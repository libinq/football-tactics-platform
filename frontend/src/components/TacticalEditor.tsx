// frontend/src/components/TacticalEditor.tsx
import React, { useState, useRef, useEffect } from 'react';
import { Stage, Layer, Line, Circle, Text, Rect } from 'react-konva';
import { TacticalSetup, Player, Position } from '../types/tactical';
import styled from 'styled-components';
import { tacticService } from '../services/api';

const EditorContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: #1e3a1e;
`;

const CanvasArea = styled.div`
  flex: 2;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
`;

const ControlPanel = styled.div`
  flex: 1;
  padding: 20px;
  background: white;
  border-left: 2px solid #333;
  overflow-y: auto;
`;

const NLPContainer = styled.div`
  margin: 20px 0;
  padding: 15px;
  border: 2px solid #4CAF50;
  border-radius: 8px;
  background: #f9f9f9;
`;

const TextArea = styled.textarea`
  width: 100%;
  height: 100px;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 14px;
  resize: vertical;
  font-family: 'Arial', sans-serif;
`;

const Button = styled.button`
  background: #4CAF50;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 4px;
  cursor: pointer;
  margin: 5px;
  font-weight: bold;

  &:hover {
    background: #45a049;
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

const FormationSelect = styled.select`
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin: 10px 0;
`;

const InstructionSlider = styled.div`
  margin: 15px 0;
`;

const SliderLabel = styled.label`
  display: block;
  font-weight: bold;
  margin-bottom: 5px;
`;

const Slider = styled.input`
  width: 100%;
  margin: 5px 0;
`;

const SuggestionList = styled.ul`
  margin-top: 10px;
  padding-left: 20px;
  list-style-type: none;
`;

const SuggestionItem = styled.li`
  background: #e8f5e8;
  padding: 8px;
  margin: 5px 0;
  border-left: 3px solid #4CAF50;
  border-radius: 3px;
`;

// 默认阵型模板
const FORMATION_TEMPLATES: { [key: string]: Position[] } = {
  '4-4-2': [
    // 守门员
    { x: 5, y: 50 },
    // 后卫线
    { x: 20, y: 20 }, { x: 20, y: 40 }, { x: 20, y: 60 }, { x: 20, y: 80 },
    // 中场线
    { x: 50, y: 25 }, { x: 50, y: 45 }, { x: 50, y: 55 }, { x: 50, y: 75 },
    // 前锋线
    { x: 80, y: 40 }, { x: 80, y: 60 }
  ],
  '4-3-3': [
    // 守门员
    { x: 5, y: 50 },
    // 后卫线
    { x: 20, y: 20 }, { x: 20, y: 40 }, { x: 20, y: 60 }, { x: 20, y: 80 },
    // 中场线
    { x: 45, y: 35 }, { x: 45, y: 50 }, { x: 45, y: 65 },
    // 前锋线
    { x: 75, y: 25 }, { x: 75, y: 50 }, { x: 75, y: 75 }
  ],
  '3-5-2': [
    // 守门员
    { x: 5, y: 50 },
    // 后卫线
    { x: 20, y: 30 }, { x: 20, y: 50 }, { x: 20, y: 70 },
    // 中场线
    { x: 40, y: 20 }, { x: 40, y: 35 }, { x: 40, y: 50 }, { x: 40, y: 65 }, { x: 40, y: 80 },
    // 前锋线
    { x: 75, y: 40 }, { x: 75, y: 60 }
  ]
};

// 默认球员数据
const createDefaultPlayers = (formation: string): Player[] => {
  const positions = FORMATION_TEMPLATES[formation] || FORMATION_TEMPLATES['4-4-2'];
  
  return positions.map((position, index) => ({
    id: `player-${index}`,
    name: `Player ${index + 1}`,
    position,
    number: index + 1,
    role: {
      name: 'Default',
      instructions: [],
      movement_freedom: 5,
      creative_freedom: 5,
      defensive_duty: 5
    },
    attributes: {
      pace: 75,
      shooting: 70,
      passing: 75,
      dribbling: 70,
      defending: 70,
      physical: 75
    },
    preferred_foot: 'right' as const
  }));
};

export const TacticalEditor: React.FC = () => {
  const [tactic, setTactic] = useState<TacticalSetup>({
    id: '',
    name: 'New Tactic',
    formation: '4-4-2',
    players: createDefaultPlayers('4-4-2'),
    instructions: {
      team_mentality: 'balanced',
      pressing_intensity: 5,
      defensive_line: 5,
      tempo: 5,
      width: 5,
      creative_freedom: 5,
      passing_directness: 5
    },
    natural_language_input: '',
    created_at: new Date(),
    updated_at: new Date(),
    is_public: false,
    tags: []
  });

  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);
  const [fieldDimensions] = useState({ width: 800, height: 520 });
  const [nlpInput, setNlpInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const stageRef = useRef<any>(null);

  // 阵型变化处理
  const handleFormationChange = (newFormation: string) => {
    const newPlayers = createDefaultPlayers(newFormation);
    setTactic(prev => ({
      ...prev,
      formation: newFormation,
      players: newPlayers,
      updated_at: new Date()
    }));
  };

  // 位置转换函数
  const positionToPixels = (position: Position): { x: number; y: number } => {
    return {
      x: (position.x / 100) * fieldDimensions.width,
      y: (position.y / 100) * fieldDimensions.height
    };
  };

  const pixelsToPosition = (x: number, y: number): Position => {
    return {
      x: Math.max(0, Math.min(100, (x / fieldDimensions.width) * 100)),
      y: Math.max(0, Math.min(100, (y / fieldDimensions.height) * 100))
    };
  };

  // 球员拖拽处理
  const handlePlayerDrag = (playerId: string, newPos: { x: number; y: number }) => {
    const updatedPlayers = tactic.players.map(player => 
      player.id === playerId 
        ? { ...player, position: pixelsToPosition(newPos.x, newPos.y) }
        : player
    );

    setTactic(prev => ({
      ...prev,
      players: updatedPlayers,
      updated_at: new Date()
    }));
  };

  // 自然语言分析
  const handleNLPAnalysis = async () => {
    if (!nlpInput.trim()) return;

    setIsAnalyzing(true);
    try {
      const response = await tacticService.analyzeNaturalLanguage(nlpInput);
      const analysis = response.data;

      setTactic(prev => ({
        ...prev,
        instructions: {
          ...prev.instructions,
          pressing_intensity: analysis.pressing_intensity || prev.instructions.pressing_intensity,
          defensive_line: analysis.defensive_line || prev.instructions.defensive_line,
          tempo: analysis.tempo || prev.instructions.tempo,
          width: analysis.width || prev.instructions.width,
          creative_freedom: analysis.creative_freedom || prev.instructions.creative_freedom,
          passing_directness: analysis.passing_directness || prev.instructions.passing_directness,
          team_mentality: analysis.team_mentality || prev.instructions.team_mentality
        },
        natural_language_input: nlpInput,
        updated_at: new Date()
      }));

      setSuggestions(analysis.suggestions || []);
    } catch (error) {
      console.error('NLP Analysis failed:', error);
      setSuggestions(['分析失败，请检查网络连接或重新描述战术']);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // 保存战术
  const handleSaveTactic = async () => {
    try {
      if (tactic.id) {
        await tacticService.updateTactic(tactic.id, tactic);
      } else {
        const response = await tacticService.createTactic(tactic);
        setTactic(prev => ({ ...prev, id: response.data.id }));
      }
      alert('战术保存成功！');
    } catch (error) {
      console.error('Save failed:', error);
      alert('保存失败，请重试');
    }
  };

  // 渲染足球场
  const renderField = () => {
    const { width, height } = fieldDimensions;
    
    return (
      <>
        {/* 球场背景 */}
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="#2e7d32"
        />
        
        {/* 球场边界 */}
        <Line
          points={[0, 0, width, 0, width, height, 0, height, 0, 0]}
          stroke="#ffffff"
          strokeWidth={3}
          closed={true}
        />
        
        {/* 中线 */}
        <Line
          points={[width / 2, 0, width / 2, height]}
          stroke="#ffffff"
          strokeWidth={2}
        />
        
        {/* 中圆 */}
        <Circle
          x={width / 2}
          y={height / 2}
          radius={60}
          stroke="#ffffff"
          strokeWidth={2}
        />
        
        {/* 左侧禁区 */}
        <Line
          points={[0, height * 0.2, width * 0.17, height * 0.2, 
                  width * 0.17, height * 0.8, 0, height * 0.8]}
          stroke="#ffffff"
          strokeWidth={2}
        />
        
        {/* 右侧禁区 */}
        <Line
          points={[width, height * 0.2, width * 0.83, height * 0.2, 
                  width * 0.83, height * 0.8, width, height * 0.8]}
          stroke="#ffffff"
          strokeWidth={2}
        />

        {/* 小禁区 */}
        <Line
          points={[0, height * 0.35, width * 0.06, height * 0.35, 
                  width * 0.06, height * 0.65, 0, height * 0.65]}
          stroke="#ffffff"
          strokeWidth={2}
        />
        
        <Line
          points={[width, height * 0.35, width * 0.94, height * 0.35, 
                  width * 0.94, height * 0.65, width, height * 0.65]}
          stroke="#ffffff"
          strokeWidth={2}
        />
      </>
    );
  };

  // 渲染球员
  const renderPlayers = () => {
    return tactic.players.map(player => {
      const pixelPos = positionToPixels(player.position);
      const isSelected = selectedPlayer === player.id;
      
      return (
        <React.Fragment key={player.id}>
          <Circle
            x={pixelPos.x}
            y={pixelPos.y}
            radius={isSelected ? 20 : 16}
            fill={isSelected ? "#FFD700" : "#2196F3"}
            stroke={isSelected ? "#FF8F00" : "#1976D2"}
            strokeWidth={3}
            draggable
            onDragEnd={(e) => handlePlayerDrag(player.id, e.target.position())}
            onClick={() => setSelectedPlayer(player.id)}
            onTap={() => setSelectedPlayer(player.id)}
          />
          <Text
            x={pixelPos.x - 8}
            y={pixelPos.y - 8}
            text={player.number.toString()}
            fontSize={14}
            fill="white"
            fontStyle="bold"
            listening={false}
          />
        </React.Fragment>
      );
    });
  };

  return (
    <EditorContainer>
      <CanvasArea>
        <Stage
          width={fieldDimensions.width}
          height={fieldDimensions.height}
          ref={stageRef}
        >
          <Layer>
            {renderField()}
            {renderPlayers()}
          </Layer>
        </Stage>
      </CanvasArea>
      
      <ControlPanel>
        <h2>⚽ 足球战术编辑器</h2>
        
        {/* 基础设置 */}
        <div>
          <label><strong>战术名称:</strong></label>
          <input
            type="text"
            value={tactic.name}
            onChange={(e) => setTactic(prev => ({ ...prev, name: e.target.value }))}
            style={{ width: '100%', padding: '5px', margin: '5px 0' }}
          />
        </div>

        <div>
          <label><strong>阵型:</strong></label>
          <FormationSelect
            value={tactic.formation}
            onChange={(e) => handleFormationChange(e.target.value)}
          >
            <option value="4-4-2">4-4-2</option>
            <option value="4-3-3">4-3-3</option>
            <option value="3-5-2">3-5-2</option>
          </FormationSelect>
        </div>

        {/* 战术指令滑块 */}
        <h3>🎯 战术指令</h3>
        
        <InstructionSlider>
          <SliderLabel>压迫强度: {tactic.instructions.pressing_intensity}/10</SliderLabel>
          <Slider
            type="range"
            min="1"
            max="10"
            value={tactic.instructions.pressing_intensity}
            onChange={(e) => setTactic(prev => ({
              ...prev,
              instructions: { ...prev.instructions, pressing_intensity: parseInt(e.target.value) }
            }))}
          />
        </InstructionSlider>

        <InstructionSlider>
          <SliderLabel>防线高度: {tactic.instructions.defensive_line}/10</SliderLabel>
          <Slider
            type="range"
            min="1"
            max="10"
            value={tactic.instructions.defensive_line}
            onChange={(e) => setTactic(prev => ({
              ...prev,
              instructions: { ...prev.instructions, defensive_line: parseInt(e.target.value) }
            }))}
          />
        </InstructionSlider>

        <InstructionSlider>
          <SliderLabel>比赛节奏: {tactic.instructions.tempo}/10</SliderLabel>
          <Slider
            type="range"
            min="1"
            max="10"
            value={tactic.instructions.tempo}
            onChange={(e) => setTactic(prev => ({
              ...prev,
              instructions: { ...prev.instructions, tempo: parseInt(e.target.value) }
            }))}
          />
        </InstructionSlider>

        <InstructionSlider>
          <SliderLabel>球场宽度: {tactic.instructions.width}/10</SliderLabel>
          <Slider
            type="range"
            min="1"
            max="10"
            value={tactic.instructions.width}
            onChange={(e) => setTactic(prev => ({
              ...prev,
              instructions: { ...prev.instructions, width: parseInt(e.target.value) }
            }))}
          />
        </InstructionSlider>

        {/* 自然语言接口 */}
        <NLPContainer>
          <h4>🎯 自然语言战术描述</h4>
          <TextArea
            value={nlpInput}
            onChange={(e) => setNlpInput(e.target.value)}
            placeholder="例如：我们要打高位压迫，快速传球，边后卫积极助攻，中场要控制节奏..."
          />
          <Button onClick={handleNLPAnalysis} disabled={isAnalyzing}>
            {isAnalyzing ? '🔄 AI分析中...' : '🔍 AI分析战术'}
          </Button>

          {suggestions.length > 0 && (
            <div>
              <h5>💡 AI建议：</h5>
              <SuggestionList>
                {suggestions.map((suggestion, index) => (
                  <SuggestionItem key={index}>{suggestion}</SuggestionItem>
                ))}
              </SuggestionList>
            </div>
          )}
        </NLPContainer>

        {/* 操作按钮 */}
        <div style={{ marginTop: '20px' }}>
          <Button onClick={handleSaveTactic}>💾 保存战术</Button>
          <Button 
            onClick={() => window.location.reload()}
            style={{ background: '#f44336' }}
          >
            🔄 重置
          </Button>
        </div>

        {/* 选中球员信息 */}
        {selectedPlayer && (
          <div style={{ marginTop: '20px', padding: '10px', background: '#f0f0f0', borderRadius: '5px' }}>
            <h4>⚽ 球员信息</h4>
            <p><strong>球员:</strong> {tactic.players.find(p => p.id === selectedPlayer)?.name}</p>
            <p><strong>号码:</strong> {tactic.players.find(p => p.id === selectedPlayer)?.number}</p>
            <p><em>拖拽球员可调整位置</em></p>
          </div>
        )}
      </ControlPanel>
    </EditorContainer>
  );
};
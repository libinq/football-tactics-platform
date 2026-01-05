// backend/src/services/nlpService.ts
import OpenAI from 'openai';

export class NLPService {
  private openai: OpenAI;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || '',
    });
  }

  async parseInstructions(naturalLanguageInput: string): Promise<any> {
    const prompt = `
你是一个专业的足球战术分析师。请分析以下战术描述，提取具体的战术参数。

用户描述: "${naturalLanguageInput}"

请以JSON格式返回以下参数（1-10的评分，其中5为中等水平）：
- pressing_intensity: 压迫强度（1=低压迫，10=疯狂压迫）
- defensive_line: 防线高度（1=很深，10=很高）
- tempo: 比赛节奏（1=很慢，10=很快）
- width: 球场宽度利用（1=中路集中，10=充分利用边路）
- creative_freedom: 创造性自由度（1=严格按位置，10=自由发挥）
- passing_directness: 传球直接性（1=短传为主，10=长传直接）

以及：
- team_mentality: "very_defensive" | "defensive" | "balanced" | "attacking" | "very_attacking"
- extracted_concepts: 识别到的足球战术概念数组
- suggestions: 基于描述提供的改进建议数组
- confidence: 分析置信度（0-1）

示例输入："我们要打高位压迫，快速反击"
示例输出：
{
  "pressing_intensity": 8,
  "defensive_line": 7,
  "tempo": 8,
  "width": 5,
  "creative_freedom": 6,
  "passing_directness": 7,
  "team_mentality": "attacking",
  "extracted_concepts": ["高位压迫", "快速反击"],
  "suggestions": ["考虑边后卫的位置以支持压迫", "确保中场有足够的体能支持高强度压迫"],
  "confidence": 0.9
}

只返回JSON，不要其他文字。
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 1000,
      });

      const content = response.choices[0].message.content;
      if (!content) throw new Error('No response from OpenAI');

      const result = JSON.parse(content);
      return result;
    } catch (error) {
      console.error('NLP parsing error:', error);
      return {
        pressing_intensity: 5,
        defensive_line: 5,
        tempo: 5,
        width: 5,
        creative_freedom: 5,
        passing_directness: 5,
        team_mentality: "balanced",
        extracted_concepts: [],
        suggestions: ["分析失败，请重新描述战术"],
        confidence: 0
      };
    }
  }

  async generateTacticalSuggestions(currentTactic: any): Promise<string[]> {
    const prompt = `
基于以下战术配置，提供3-5个具体的改进建议：

阵型: ${currentTactic.formation}
压迫强度: ${currentTactic.instructions.pressing_intensity}/10
防线高度: ${currentTactic.instructions.defensive_line}/10
比赛节奏: ${currentTactic.instructions.tempo}/10
队伍心态: ${currentTactic.instructions.team_mentality}

请提供具体的、可操作的建议，每个建议一行。
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 500,
      });

      const suggestions = response.choices[0].message.content
        ?.split('\n')
        .filter(line => line.trim().length > 0)
        .map(line => line.replace(/^\d+\.\s*/, '').trim()) || [];

      return suggestions.slice(0, 5);
    } catch (error) {
      console.error('Suggestion generation error:', error);
      return ["暂时无法生成建议，请稍后重试"];
    }
  }
}
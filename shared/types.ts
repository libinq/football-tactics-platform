// shared/types.ts
export interface Position {
  x: number;  // 0-100 (球场宽度百分比)
  y: number;  // 0-100 (球场长度百分比)
}

export interface PlayerAttributes {
  pace: number;       // 1-100
  shooting: number;   // 1-100
  passing: number;    // 1-100
  dribbling: number;  // 1-100
  defending: number;  // 1-100
  physical: number;   // 1-100
}

export interface PlayerRole {
  name: string;
  instructions: string[];
  movement_freedom: number;  // 1-10
  creative_freedom: number;  // 1-10
  defensive_duty: number;    // 1-10
}

export interface Player {
  id: string;
  name: string;
  position: Position;
  role: PlayerRole;
  number: number;
  attributes: PlayerAttributes;
  preferred_foot: 'left' | 'right' | 'both';
}

export interface TacticalInstructions {
  team_mentality: 'very_defensive' | 'defensive' | 'balanced' | 'attacking' | 'very_attacking';
  pressing_intensity: number;    // 1-10
  defensive_line: number;        // 1-10 (higher = more advanced)
  tempo: number;                 // 1-10
  width: number;                 // 1-10
  creative_freedom: number;      // 1-10
  passing_directness: number;    // 1-10
}

export interface TacticalSetup {
  id: string;
  name: string;
  formation: string;
  players: Player[];
  instructions: TacticalInstructions;
  natural_language_input: string;
  user_id?: string;
  created_at: Date;
  updated_at: Date;
  is_public: boolean;
  tags: string[];
}

export interface FormationTemplate {
  name: string;
  positions: Position[];
  default_roles: string[];
}

export interface NLPAnalysisResult {
  parsedInstructions: Partial<TacticalInstructions>;
  confidence: number;
  extractedConcepts: string[];
  suggestions: string[];
}
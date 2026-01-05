// frontend/src/types/tactical.ts
export interface Position {
  x: number;
  y: number;
}

export interface PlayerAttributes {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
}

export interface PlayerRole {
  name: string;
  instructions: string[];
  movement_freedom: number;
  creative_freedom: number;
  defensive_duty: number;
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
  pressing_intensity: number;
  defensive_line: number;
  tempo: number;
  width: number;
  creative_freedom: number;
  passing_directness: number;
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
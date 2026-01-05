// backend/src/models/Tactic.ts
import mongoose from 'mongoose';

const TacticSchema = new mongoose.Schema({
  name: { type: String, required: true },
  formation: { type: String, required: true },
  players: [{
    id: String,
    name: String,
    position: {
      x: Number,
      y: Number
    },
    role: {
      name: String,
      instructions: [String],
      movement_freedom: Number,
      creative_freedom: Number,
      defensive_duty: Number
    },
    number: Number,
    attributes: {
      pace: Number,
      shooting: Number,
      passing: Number,
      dribbling: Number,
      defending: Number,
      physical: Number
    },
    preferred_foot: String
  }],
  instructions: {
    team_mentality: String,
    pressing_intensity: Number,
    defensive_line: Number,
    tempo: Number,
    width: Number,
    creative_freedom: Number,
    passing_directness: Number
  },
  natural_language_input: String,
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  is_public: { type: Boolean, default: false },
  tags: [String],
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

export const Tactic = mongoose.model('Tactic', TacticSchema);
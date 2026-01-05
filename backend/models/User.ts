// backend/src/models/User.ts
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profile: {
    full_name: String,
    coaching_level: String,
    favorite_formation: String,
    team_name: String
  },
  created_at: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', UserSchema);
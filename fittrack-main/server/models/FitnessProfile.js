// server/models/FitnessProfile.js
import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  height:       { type: Number, required: true },
  weight:       { type: Number, required: true },
  workoutStyle: { type: String, required: true },
  goalWeight:   { type: Number, required: true },
  currentBMI:   { type: Number, required: true },
  createdAt:    { type: Date, default: Date.now }
});

export default mongoose.model('FitnessProfile', ProfileSchema);

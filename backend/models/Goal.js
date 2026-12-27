const mongoose = require('mongoose');
const ownedByUser = require('../utils/tenant');

const contributionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  note: { type: String, default: '', trim: true, maxlength: 120 },
  // Chosen by the browser for one submission; a repeat is recognised by it.
  clientKey: { type: String },
});

const goalSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
    goalName: { type: String, required: true, trim: true, maxlength: 60 },
    targetAmount: { type: Number, required: true, min: 1 },
    // Always the sum of `contributions`.
    currentAmount: { type: Number, default: 0, min: 0 },
    deadline: { type: Date, required: true },
    description: { type: String, default: '', trim: true, maxlength: 200 },
    contributions: { type: [contributionSchema], default: [] },
  },
  { timestamps: true }
);

goalSchema.plugin(ownedByUser);

module.exports = mongoose.model('Goal', goalSchema);

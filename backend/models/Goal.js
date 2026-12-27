const mongoose = require('mongoose');

const contributionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  date: { type: Date, required: true },
  note: { type: String, default: '', trim: true, maxlength: 120 },
});

const goalSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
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

module.exports = mongoose.model('Goal', goalSchema);

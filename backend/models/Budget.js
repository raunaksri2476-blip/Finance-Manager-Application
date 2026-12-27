const mongoose = require('mongoose');
const ownedByUser = require('../utils/tenant');

/** A budget repeats every month or year; spending is counted within the current period. */
const budgetSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    categoryID: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    budgetAmount: { type: Number, required: true, min: 1 },
    period: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    alertThreshold: { type: Number, default: 80, min: 1, max: 100 },
  },
  { timestamps: true }
);

budgetSchema.index({ userID: 1, categoryID: 1, period: 1 }, { unique: true });

budgetSchema.plugin(ownedByUser);

module.exports = mongoose.model('Budget', budgetSchema);

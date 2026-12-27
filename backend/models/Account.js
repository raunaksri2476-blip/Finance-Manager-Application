const mongoose = require('mongoose');
const ownedByUser = require('../utils/tenant');

const ACCOUNT_TYPES = ['Bank Account', 'Savings Account', 'Cash', 'Credit Card', 'Wallet', 'Investment', 'Other'];

const accountSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
    accountName: { type: String, required: true, trim: true, maxlength: 60 },
    accountType: { type: String, enum: ACCOUNT_TYPES, default: 'Bank Account' },
    // Signed: money owed on a credit card is a negative balance.
    balance: { type: Number, default: 0 },
    institution: { type: String, default: '', trim: true, maxlength: 60 },
    lastFour: { type: String, default: '', maxlength: 4 },
    description: { type: String, default: '', trim: true, maxlength: 200 },
  },
  { timestamps: true }
);

accountSchema.plugin(ownedByUser);

module.exports = mongoose.model('Account', accountSchema);
module.exports.ACCOUNT_TYPES = ACCOUNT_TYPES;

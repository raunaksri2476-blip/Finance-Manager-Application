const mongoose = require('mongoose');
const ownedByUser = require('../utils/tenant');

const transactionSchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true },
    accountID: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    categoryID: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    amount: { type: Number, required: true, min: 0.01 },
    transactionType: { type: String, enum: ['Income', 'Expense'], required: true },
    // A calendar date, stored as midnight UTC so it never shifts between time zones.
    transactionDate: { type: Date, required: true },
    description: { type: String, required: true, trim: true, maxlength: 120 },
    notes: { type: String, default: '', trim: true, maxlength: 500 },
    // Chosen by the browser for one submission, so sending it twice saves it once.
    clientKey: { type: String },
  },
  { timestamps: true }
);

transactionSchema.index({ userID: 1, transactionDate: -1, _id: -1 });
transactionSchema.index({ userID: 1, categoryID: 1, transactionDate: -1 });
transactionSchema.index({ userID: 1, accountID: 1, transactionDate: -1 });

transactionSchema.index({ userID: 1, clientKey: 1 }, { unique: true, partialFilterExpression: { clientKey: { $type: 'string' } } });
transactionSchema.plugin(ownedByUser);

module.exports = mongoose.model('Transaction', transactionSchema);

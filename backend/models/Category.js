const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    categoryName: { type: String, required: true, trim: true, maxlength: 40 },
    categoryType: { type: String, enum: ['Income', 'Expense'], required: true },
    icon: { type: String, default: 'Tag', maxlength: 40 },
    color: { type: String, default: '#7E8696' },
    // Essential spending feeds the spending plan calculation.
    isEssential: { type: Boolean, default: false },
    // "Other" receives transactions when another category is deleted.
    isFallback: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.index(
  { userID: 1, categoryType: 1, categoryName: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

module.exports = mongoose.model('Category', categorySchema);

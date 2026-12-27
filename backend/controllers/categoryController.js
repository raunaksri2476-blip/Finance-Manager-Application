const Budget = require('../models/Budget');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { withTransaction } = require('../config/db');
const { AppError } = require('../utils/http');
const { requireRoom } = require('../utils/quota');
const serialize = require('../utils/serialize');

const DUPLICATE = 'You already have a category with this name.';
const rejectDuplicate = (err) => {
  if (err.code === 11000) throw new AppError(409, DUPLICATE, { fields: { name: DUPLICATE } });
  throw err;
};

const getCategories = async (req, res) => {
  const categories = await Category.find({ userID: req.user._id }).sort({ isFallback: 1, createdAt: 1, _id: 1 }).lean();
  res.json({ categories: categories.map(serialize.category) });
};

const createCategory = async (req, res) => {
  const { name, type, icon, color, isEssential } = req.data;
  await requireRoom(Category, req.user._id);
  const category = await Category.create({
    userID: req.user._id,
    categoryName: name,
    categoryType: type === 'income' ? 'Income' : 'Expense',
    icon,
    color,
    isEssential: type === 'expense' && isEssential,
  }).catch(rejectDuplicate);
  res.status(201).json({ category: serialize.category(category) });
};

/** The type is fixed, because existing transactions depend on it. */
const updateCategory = async (req, res) => {
  const { name, icon, color, isEssential } = req.data;
  const category = await Category.findOne({ _id: req.params.id, userID: req.user._id });
  if (!category) throw new AppError(404, 'This category no longer exists.');
  if (category.isFallback && name !== category.categoryName) throw new AppError(400, 'The "Other" category cannot be renamed.');

  category.categoryName = name;
  if (icon) category.icon = icon;
  if (color) category.color = color;
  if (isEssential !== undefined && category.categoryType === 'Expense') category.isEssential = isEssential;
  await category.save().catch(rejectDuplicate);
  res.json({ category: serialize.category(category) });
};

/** Moves the category's transactions to "Other" and removes its budgets. */
const deleteCategory = async (req, res) => {
  const userID = req.user._id;
  const movedTransactions = await withTransaction(async (session) => {
    const category = await Category.findOne({ _id: req.params.id, userID }).session(session || null);
    if (!category) throw new AppError(404, 'This category no longer exists.');
    if (category.isFallback) throw new AppError(400, 'The "Other" category cannot be deleted.');

    const fallback = await Category.findOne({ userID, categoryType: category.categoryType, isFallback: true }).session(session || null);
    const moved = await Transaction.updateMany({ userID, categoryID: category._id }, { categoryID: fallback._id }, { session });
    await Budget.deleteMany({ userID, categoryID: category._id }, { session });
    await Category.deleteOne({ _id: category._id, userID }, { session });
    return moved.modifiedCount;
  });
  res.json({ ok: true, movedTransactions });
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };

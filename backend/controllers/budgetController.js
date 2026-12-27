const Budget = require('../models/Budget');
const Category = require('../models/Category');
const { getBudgetsWithSpending } = require('../services/budgetService');
const { checkBudgetAlerts } = require('../services/notificationService');
const { AppError } = require('../utils/http');
const { requireRoom } = require('../utils/quota');

const respondWith = async (req, res, status, budget) => {
  await checkBudgetAlerts(req.user, req.today, [budget.categoryID]);
  const [view] = await getBudgetsWithSpending(req.user._id, req.today, { _id: budget._id });
  res.status(status).json({ budget: view });
};

const getBudgets = async (req, res) => res.json({ budgets: await getBudgetsWithSpending(req.user._id, req.today) });

const createBudget = async (req, res) => {
  const userID = req.user._id;
  const { categoryId, limit, period, alertThreshold } = req.data;
  await requireRoom(Budget, userID);
  if (!(await Category.exists({ _id: categoryId, userID, categoryType: 'Expense' }))) {
    throw new AppError(400, 'Choose one of your expense categories.', { fields: { categoryId: 'Choose an expense category.' } });
  }
  const budget = await Budget.create({ userID, categoryID: categoryId, budgetAmount: limit, period, alertThreshold }).catch((err) => {
    if (err.code !== 11000) throw err;
    const message = `This category already has a ${period} budget.`;
    throw new AppError(409, message, { fields: { categoryId: message } });
  });
  await respondWith(req, res, 201, budget);
};

const updateBudget = async (req, res) => {
  const { limit, alertThreshold } = req.data;
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, userID: req.user._id },
    { $set: { ...(limit !== undefined && { budgetAmount: limit }), ...(alertThreshold !== undefined && { alertThreshold }) } },
    { returnDocument: 'after', runValidators: true }
  );
  if (!budget) throw new AppError(404, 'This budget no longer exists.');
  await respondWith(req, res, 200, budget);
};

const deleteBudget = async (req, res) => {
  const result = await Budget.deleteOne({ _id: req.params.id, userID: req.user._id });
  if (!result.deletedCount) throw new AppError(404, 'This budget no longer exists.');
  res.json({ ok: true });
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget };

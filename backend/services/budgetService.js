const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { monthRange, yearRange } = require('../utils/dates');
const serialize = require('../utils/serialize');

const periodRange = (period, today) => (period === 'yearly' ? yearRange(today) : monthRange(today));

/** Every budget of the user with spending in its current period, in two queries. */
const getBudgetsWithSpending = async (userID, today, extraFilter = {}) => {
  const budgets = await Budget.find({ userID, ...extraFilter }).populate({ path: 'categoryID', match: { userID } }).sort({ createdAt: 1 }).lean();
  const valid = budgets.filter((b) => b.categoryID);
  if (!valid.length) return [];

  const month = monthRange(today);
  const year = yearRange(today);
  const sums = await Transaction.aggregate([
    {
      $match: {
        userID,
        transactionType: 'Expense',
        categoryID: { $in: valid.map((b) => b.categoryID._id) },
        transactionDate: { $gte: year.start, $lt: year.end },
      },
    },
    {
      $group: {
        _id: '$categoryID',
        yearly: { $sum: '$amount' },
        monthly: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ['$transactionDate', month.start] }, { $lt: ['$transactionDate', month.end] }] },
              '$amount',
              0,
            ],
          },
        },
      },
    },
  ]);
  const spent = new Map(sums.map((s) => [String(s._id), s]));
  return valid.map((b) =>
    serialize.budget(b, spent.get(String(b.categoryID._id))?.[b.period] || 0, periodRange(b.period, today))
  );
};

module.exports = { getBudgetsWithSpending };

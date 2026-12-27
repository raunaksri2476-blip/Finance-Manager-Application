const Account = require('../models/Account');
const Category = require('../models/Category');
const Goal = require('../models/Goal');
const Transaction = require('../models/Transaction');
const { getBudgetsWithSpending } = require('./budgetService');
const { buildInsights } = require('./insightService');
const { round2, percent, change } = require('../utils/money');
const { addDays, toDay, monthStart, monthKey, monthRange, yearRange, daysBetween, comparableRange } = require('../utils/dates');
const serialize = require('../utils/serialize');

const TREND_DAYS = 365;
const CASH_FLOW_MONTHS = 12;

const TX_REFS = [
  { path: 'accountID', select: 'accountName' },
  { path: 'categoryID', select: 'categoryName categoryType icon color isEssential isFallback' },
];

const inRange = ({ start, end }) => ({ $and: [{ $gte: ['$transactionDate', start] }, { $lt: ['$transactionDate', end] }] });
const sumIf = (condition) => ({ $sum: { $cond: [condition, '$amount', 0] } });
const isType = (type) => ({ $eq: ['$transactionType', type] });

/** Totals and category amounts of a period next to the same figures of the one before. */
const comparePeriods = async (userID, current, previous) => {
  const rows = await Transaction.aggregate([
    { $match: { userID, transactionDate: { $gte: previous.start, $lt: current.end } } },
    {
      $group: {
        _id: { category: '$categoryID', type: '$transactionType' },
        amount: sumIf(inRange(current)),
        previous: sumIf(inRange(previous)),
        count: { $sum: { $cond: [inRange(current), 1, 0] } },
      },
    },
    { $lookup: { from: Category.collection.name, localField: '_id.category', foreignField: '_id', as: 'category' } },
  ]);

  const list = (type) =>
    rows
      .filter((r) => r._id.type === type && (r.amount > 0 || r.previous > 0))
      .map((r) => ({
        id: String(r._id.category),
        name: r.category[0]?.categoryName || 'Uncategorised',
        icon: r.category[0]?.icon || 'Tag',
        color: r.category[0]?.color || '#7E8696',
        isEssential: Boolean(r.category[0]?.isEssential),
        amount: round2(r.amount),
        previous: round2(r.previous),
        change: change(r.amount, r.previous),
        count: r.count,
      }))
      .sort((a, b) => b.amount - a.amount || b.previous - a.previous);

  const income = list('Income');
  const expenses = list('Expense');
  const total = (items, key) => round2(items.reduce((sum, c) => sum + c[key], 0));
  const totalsOf = (key) => {
    const earned = total(income, key);
    const spent = total(expenses, key);
    return { income: earned, expenses: spent, net: round2(earned - spent), savingsRate: percent(earned - spent, earned) };
  };

  const share = (items, whole) => items.map((c) => ({ ...c, share: percent(c.amount, whole) }));
  const now = totalsOf('amount');
  const before = totalsOf('previous');
  return {
    totals: now,
    previousTotals: before,
    change: { income: change(now.income, before.income), expenses: change(now.expenses, before.expenses) },
    income: share(income, now.income),
    expenses: share(expenses, now.expenses),
    count: rows.reduce((n, r) => n + r.count, 0),
  };
};

/** Income and expenses for each month (or day) of a range, including empty ones. */
const flowSeries = async (userID, { start, end }, unit) => {
  const rows = await Transaction.aggregate([
    { $match: { userID, transactionDate: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: { $dateToString: { date: '$transactionDate', format: unit === 'day' ? '%Y-%m-%d' : '%Y-%m' } },
        income: sumIf(isType('Income')),
        expenses: sumIf(isType('Expense')),
      },
    },
  ]);
  const byKey = new Map(rows.map((r) => [r._id, r]));
  const series = [];
  for (let d = start; d < end; d = unit === 'day' ? addDays(d, 1) : monthStart(d, 1)) {
    const key = unit === 'day' ? toDay(d) : monthKey(d);
    const row = byKey.get(key);
    series.push({ key, income: round2(row?.income), expenses: round2(row?.expenses) });
  }
  return series;
};

const getDashboard = async (user, today) => {
  const userID = user._id;
  const current = monthRange(today);
  const previous = comparableRange(current, monthRange(today, -1), today);

  const [accounts, period, cashFlow, dailyNet, recent, budgets, goalDocs] = await Promise.all([
    Account.find({ userID }).sort({ createdAt: 1 }).lean(),
    comparePeriods(userID, current, previous),
    flowSeries(userID, { start: monthStart(today, 1 - CASH_FLOW_MONTHS), end: current.end }, 'month'),
    Transaction.aggregate([
      { $match: { userID, transactionDate: { $gt: addDays(today, -TREND_DAYS) } } },
      {
        $group: {
          _id: '$transactionDate',
          net: { $sum: { $cond: [isType('Income'), '$amount', { $multiply: ['$amount', -1] }] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Transaction.find({ userID }).sort({ transactionDate: -1, _id: -1 }).limit(6).populate(TX_REFS).lean(),
    getBudgetsWithSpending(userID, today),
    Goal.find({ userID }).sort({ deadline: 1 }).lean(),
  ]);

  const goals = goalDocs.map((g) => serialize.goal(g, today));
  const assets = accounts.reduce((sum, a) => sum + Math.max(0, a.balance), 0);
  const owed = accounts.reduce((sum, a) => sum + Math.max(0, -a.balance), 0);

  return {
    today: toDay(today),
    balance: { total: round2(assets - owed), assets: round2(assets), owed: round2(owed) },
    accounts: accounts.map((a) => serialize.account(a)),
    month: {
      key: monthKey(today),
      totals: period.totals,
      previousTotals: period.previousTotals,
      change: period.change,
      expenses: period.expenses.filter((c) => c.amount > 0),
    },
    cashFlow,
    dailyNet: dailyNet.map((d) => ({ date: toDay(d._id), net: round2(d.net) })),
    recent: recent.map(serialize.transaction),
    budgets,
    goals: goals.map(({ contributions, ...g }) => g), // eslint-disable-line no-unused-vars
    insights: buildInsights({
      currency: user.currency, totals: period.totals, expenses: period.expenses, budgets, goals,
      comparedWith: 'in the same days last month',
    }),
  };
};

const getPeriodReport = async (user, today, period, anchor) => {
  const userID = user._id;
  const rangeOf = period === 'year' ? yearRange : monthRange;
  const current = rangeOf(anchor);
  const fullPrevious = rangeOf(anchor, -1);
  const previous = comparableRange(current, fullPrevious, today);
  const isPartial = previous.end < fullPrevious.end;

  const [comparison, series, largest, first] = await Promise.all([
    comparePeriods(userID, current, previous),
    flowSeries(userID, current, period === 'year' ? 'month' : 'day'),
    Transaction.find({ userID, transactionType: 'Expense', transactionDate: { $gte: current.start, $lt: current.end } })
      .sort({ amount: -1, _id: -1 }).limit(5).populate(TX_REFS).lean(),
    Transaction.findOne({ userID }).sort({ transactionDate: 1 }).select('transactionDate').lean(),
  ]);

  const elapsed = Math.min(daysBetween(current.start, current.end), Math.max(1, daysBetween(current.start, today) + 1));
  const largestExpenses = largest.map(serialize.transaction);
  const noun = period === 'year' ? 'year' : 'month';
  return {
    period,
    start: toDay(current.start),
    end: toDay(addDays(current.end, -1)),
    firstTransaction: first ? toDay(first.transactionDate) : null,
    isPartial,
    ...comparison,
    income: comparison.income.filter((c) => c.amount > 0),
    expenses: comparison.expenses.filter((c) => c.amount > 0),
    averageDailySpend: round2(comparison.totals.expenses / elapsed),
    series,
    largestExpenses,
    insights: buildInsights({
      currency: user.currency, totals: comparison.totals, expenses: comparison.expenses, largest: largestExpenses[0],
      comparedWith: isPartial ? `in the same days the ${noun} before` : `the ${noun} before`,
    }),
  };
};

const SAVINGS_TARGET = 0.2;
const NEAR_LIMIT = 85;

/**
 * Suggests a monthly spending limit: income minus a 20% savings target, but never
 * below essential spending. Averages use finished months that contain
 * transactions, so a new user or a half finished month does not distort them.
 */
const getSpendingPlan = async (user, today, months) => {
  const userID = user._id;
  const current = monthRange(today);
  const start = monthStart(today, -months);

  const [flows, essentialRows, budgets] = await Promise.all([
    flowSeries(userID, { start, end: current.end }, 'month'),
    Category.find({ userID, isEssential: true }).distinct('_id').then((ids) =>
      Transaction.aggregate([
        { $match: { userID, categoryID: { $in: ids }, transactionType: 'Expense', transactionDate: { $gte: start, $lt: current.end } } },
        { $group: { _id: { $dateToString: { date: '$transactionDate', format: '%Y-%m' } }, amount: { $sum: '$amount' } } },
      ])
    ),
    getBudgetsWithSpending(userID, today),
  ]);

  const thisMonth = flows[flows.length - 1];
  const finished = flows.slice(0, -1).filter((m) => m.income > 0 || m.expenses > 0);
  const basis = finished.length ? finished : [thisMonth];
  const essentialByMonth = new Map(essentialRows.map((r) => [r._id, r.amount]));
  const average = (pick) => round2(basis.reduce((sum, m) => sum + pick(m), 0) / basis.length);

  const averageIncome = average((m) => m.income);
  const averageExpenses = average((m) => m.expenses);
  const essentials = average((m) => essentialByMonth.get(m.key) || 0);
  const savingsTarget = round2(averageIncome * SAVINGS_TARGET);
  const hasIncome = averageIncome > 0;
  const limit = hasIncome ? round2(Math.max(essentials, averageIncome - savingsTarget)) : null;

  const daysLeft = daysBetween(today, current.end); // includes today
  const remaining = hasIncome ? round2(limit - thisMonth.expenses) : null;
  const used = hasIncome ? percent(thisMonth.expenses, limit) : null;
  const monthly = budgets.filter((b) => b.period === 'monthly');

  return {
    months,
    basisMonths: finished.length,
    averageIncome,
    averageExpenses,
    essentials,
    savingsTarget,
    limit,
    spentThisMonth: thisMonth.expenses,
    remaining,
    percentUsed: used,
    status: !hasIncome ? 'unknown' : remaining < 0 ? 'over' : used >= NEAR_LIMIT ? 'warning' : 'ok',
    daysLeft,
    dailyAllowance: hasIncome ? round2(Math.max(0, remaining) / daysLeft) : null,
    savingsRate: percent(averageIncome - averageExpenses, averageIncome),
    budgeted: round2(monthly.reduce((sum, b) => sum + b.limit, 0)),
    series: flows,
  };
};

module.exports = { getDashboard, getPeriodReport, getSpendingPlan };

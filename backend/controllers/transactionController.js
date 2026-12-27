const Account = require('../models/Account');
const Category = require('../models/Category');
const Transaction = require('../models/Transaction');
const { withTransaction } = require('../config/db');
const { checkBudgetAlerts } = require('../services/notificationService');
const { AppError } = require('../utils/http');
const { addMoney, round2 } = require('../utils/money');
const { addDays, toDay } = require('../utils/dates');
const { requireRoom } = require('../utils/quota');
const transactionRefs = require('../utils/refs');
const serialize = require('../utils/serialize');

const EXPORT_LIMIT = 20000;
const TYPE = { income: 'Income', expense: 'Expense' };
const SORTS = {
  newest: { transactionDate: -1, _id: -1 },
  oldest: { transactionDate: 1, _id: 1 },
  highest: { amount: -1, _id: -1 },
  lowest: { amount: 1, _id: 1 },
};

const withRefs = (query, userID) => query.populate(transactionRefs(userID));
const present = async (userID, _id) => serialize.transaction(await withRefs(Transaction.findOne({ _id, userID }), userID).lean());

const effect = (type, amount) => (type === 'Income' ? amount : -amount);

const applyToBalance = async (userID, accountID, delta, session) => {
  const account = await Account.findOneAndUpdate({ _id: accountID, userID }, addMoney('balance', delta), { session, updatePipeline: true });
  if (!account) throw new AppError(400, 'Choose one of your accounts.', { fields: { accountId: 'This account no longer exists.' } });
};

const requireCategory = async (userID, categoryID, type, session) => {
  // A write, so that deleting the category at the same moment conflicts instead of leaving a loose end.
  const category = await Category.findOneAndUpdate({ _id: categoryID, userID, categoryType: type }, { lastUsedAt: new Date() }, { session, timestamps: false });
  if (!category) {
    throw new AppError(400, 'Choose a category that matches the transaction type.', { fields: { categoryId: 'Choose a matching category.' } });
  }
};

const buildFilter = async (userID, { search, type, categoryId, accountId, from, to }) => {
  const filter = { userID };
  if (type) filter.transactionType = TYPE[type];
  if (categoryId) filter.categoryID = categoryId;
  if (accountId) filter.accountID = accountId;
  if (from || to) filter.transactionDate = { ...(from && { $gte: from }), ...(to && { $lt: addDays(to, 1) }) };
  if (search) {
    const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const [categories, accounts] = await Promise.all([
      Category.find({ userID, categoryName: pattern }).distinct('_id'),
      Account.find({ userID, accountName: pattern }).distinct('_id'),
    ]);
    filter.$or = [
      { description: pattern },
      { notes: pattern },
      { categoryID: { $in: categories } },
      { accountID: { $in: accounts } },
    ];
  }
  return filter;
};

const getTransactions = async (req, res) => {
  const { sort, page, limit, ...filters } = req.data;
  const filter = await buildFilter(req.user._id, filters);

  // Aggregation does not cast ids the way find() does.
  const match = Transaction.find(filter).cast(Transaction, { ...filter });
  const [items, totals] = await Promise.all([
    withRefs(Transaction.find(filter), req.user._id).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit).lean(),
    Transaction.aggregate([
      { $match: match },
      { $group: { _id: '$transactionType', count: { $sum: 1 }, amount: { $sum: '$amount' } } },
    ]),
  ]);

  const of = (type) => totals.find((t) => t._id === type);
  const total = totals.reduce((n, t) => n + t.count, 0);
  res.json({
    transactions: items.map(serialize.transaction),
    page,
    total,
    hasMore: page * limit < total,
    income: round2(of('Income')?.amount),
    expenses: round2(of('Expense')?.amount),
  });
};

/** The same submission arrived twice: answers with what the first one saved. */
const repeatOf = async (userID, clientKey, { amount, type, accountId }) => {
  const saved = await Transaction.findOne({ userID, clientKey }).lean();
  if (!saved) throw new AppError(409, 'This was already sent. Please check your transactions.');
  if (saved.amount !== amount || saved.transactionType !== TYPE[type] || String(saved.accountID) !== accountId) {
    throw new AppError(409, 'This transaction was already saved with other values. Please check your transactions.');
  }
  return saved;
};

const createTransaction = async (req, res) => {
  const userID = req.user._id;
  const clientKey = req.submissionKey;
  await requireRoom(Transaction, userID);
  const { title, amount, type, accountId, categoryId, date, notes } = req.data;
  const transactionType = TYPE[type];

  const created = await withTransaction(async (session) => {
    await requireCategory(userID, categoryId, transactionType, session);
    await applyToBalance(userID, accountId, effect(transactionType, amount), session);
    const [doc] = await Transaction.create(
      [{ userID, accountID: accountId, categoryID: categoryId, amount, transactionType, transactionDate: date, description: title, notes, clientKey }],
      { session }
    );
    return doc;
  }).catch((err) => {
    if (err.code === 11000 && err.keyPattern?.clientKey) return repeatOf(userID, clientKey, req.data);
    throw err;
  });

  await checkBudgetAlerts(req.user, req.today, [categoryId]);
  res.status(201).json({ transaction: await present(userID, created._id) });
};

const updateTransaction = async (req, res) => {
  const userID = req.user._id;
  const { title, amount, type, accountId, categoryId, date, notes } = req.data;

  const updated = await withTransaction(async (session) => {
    const before = await Transaction.findOne({ _id: req.params.id, userID }).session(session || null).lean();
    if (!before) throw new AppError(404, 'This transaction no longer exists.');

    const next = {
      accountID: accountId ?? String(before.accountID),
      categoryID: categoryId ?? String(before.categoryID),
      amount: amount ?? before.amount,
      transactionType: type ? TYPE[type] : before.transactionType,
      transactionDate: date ?? before.transactionDate,
      description: title ?? before.description,
      notes: notes ?? before.notes,
    };
    await requireCategory(userID, next.categoryID, next.transactionType, session);

    // The new account comes first: if it is not the user's, nothing has changed yet.
    await applyToBalance(userID, next.accountID, effect(next.transactionType, next.amount), session);
    await applyToBalance(userID, before.accountID, -effect(before.transactionType, before.amount), session);
    return Transaction.findOneAndUpdate({ _id: before._id, userID }, { $set: next }, { returnDocument: 'after', session, runValidators: true });
  });

  await checkBudgetAlerts(req.user, req.today, [updated.categoryID]);
  res.json({ transaction: await present(userID, updated._id) });
};

const deleteTransaction = async (req, res) => {
  const userID = req.user._id;
  await withTransaction(async (session) => {
    const removed = await Transaction.findOneAndDelete({ _id: req.params.id, userID }, { session });
    if (!removed) throw new AppError(404, 'This transaction no longer exists.');
    await applyToBalance(userID, removed.accountID, -effect(removed.transactionType, removed.amount), session);
  });
  res.json({ ok: true });
};

/** Quotes a CSV cell and stops spreadsheet programs from running it as a formula. */
const csvCell = (value) => {
  const raw = String(value ?? '');
  const safe = typeof value === 'string' && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
};

const exportTransactions = async (req, res) => {
  const { sort, page, limit, ...filters } = req.data; // eslint-disable-line no-unused-vars
  const filter = await buildFilter(req.user._id, filters);
  const items = await withRefs(Transaction.find(filter), req.user._id).sort(SORTS[sort]).limit(EXPORT_LIMIT).lean();

  const rows = items.map(serialize.transaction).map((t) =>
    [t.date, t.title, t.category?.name, t.account.name, t.type, t.type === 'income' ? t.amount : -t.amount, t.notes].map(csvCell).join(',')
  );
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="vynqro-transactions-${toDay(req.today)}.csv"`);
  // The byte order mark makes Excel read the file as UTF-8.
  res.send(`\uFEFF${[`Date,Description,Category,Account,Type,Amount (${req.user.currency}),Notes`, ...rows].join('\r\n')}`);
};

module.exports = { getTransactions, createTransaction, updateTransaction, deleteTransaction, exportTransactions };

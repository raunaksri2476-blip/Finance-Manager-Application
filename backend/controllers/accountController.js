const Account = require('../models/Account');
const Transaction = require('../models/Transaction');
const { withTransaction } = require('../config/db');
const { AppError } = require('../utils/http');
const { round2 } = require('../utils/money');
const serialize = require('../utils/serialize');

const toFields = ({ name, type, balance, institution, lastFour, description }) =>
  Object.fromEntries(
    Object.entries({
      accountName: name,
      accountType: type,
      balance: balance === undefined ? undefined : round2(balance),
      institution,
      lastFour,
      description,
    }).filter(([, v]) => v !== undefined)
  );

const getAccounts = async (req, res) => {
  const userID = req.user._id;
  const [accounts, counts] = await Promise.all([
    Account.find({ userID }).sort({ createdAt: 1 }).lean(),
    Transaction.aggregate([{ $match: { userID } }, { $group: { _id: '$accountID', count: { $sum: 1 } } }]),
  ]);
  const stats = new Map(counts.map((c) => [String(c._id), c]));
  res.json({ accounts: accounts.map((a) => serialize.account(a, stats.get(String(a._id)))) });
};

const createAccount = async (req, res) => {
  const account = await Account.create({ ...toFields(req.data), userID: req.user._id });
  res.status(201).json({ account: serialize.account(account) });
};

const updateAccount = async (req, res) => {
  const account = await Account.findOneAndUpdate(
    { _id: req.params.id, userID: req.user._id },
    { $set: toFields(req.data) },
    { returnDocument: 'after', runValidators: true }
  );
  if (!account) throw new AppError(404, 'This account no longer exists.');
  res.json({ account: serialize.account(account) });
};

/** Removes the account together with its transactions. */
const deleteAccount = async (req, res) => {
  const deletedTransactions = await withTransaction(async (session) => {
    const account = await Account.findOneAndDelete({ _id: req.params.id, userID: req.user._id }, { session });
    if (!account) throw new AppError(404, 'This account no longer exists.');
    const result = await Transaction.deleteMany({ accountID: account._id, userID: req.user._id }, { session });
    return result.deletedCount;
  });
  res.json({ ok: true, deletedTransactions });
};

module.exports = { getAccounts, createAccount, updateAccount, deleteAccount };

const { isAdmin } = require('../config/env');
const { isEmailConfigured } = require('../services/emailService');
const { round2, percent } = require('./money');
const { toDay, daysBetween } = require('./dates');

const DAYS_PER_MONTH = 30.44;

const id = (v) => String(v?._id || v || '');

const user = (u) => ({
  id: id(u),
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  currency: u.currency,
  dateFormat: u.dateFormat,
  emailVerified: Boolean(u.emailVerified),
  canVerifyEmail: isEmailConfigured() && !u.emailVerified,
  // Logging in asks for a code sent by email.
  emailCodes: isEmailConfigured() && Boolean(u.emailVerified) && !u.mfaEnabled,
  mfaEnabled: Boolean(u.mfaEnabled),
  isAdmin: isAdmin(id(u)),
  createdAt: u.createdAt,
});

/** What the admin page shows about a person. Nothing about their money, phone or security settings. */
const member = (u) => ({
  id: id(u),
  name: u.name,
  email: u.email,
  joinedAt: u.createdAt,
  lastLoginAt: u.lastLoginAt || null,
});

const account = (a, stats) => ({
  id: id(a),
  name: a.accountName,
  type: a.accountType,
  balance: round2(a.balance),
  institution: a.institution || '',
  lastFour: a.lastFour || '',
  description: a.description || '',
  transactionCount: stats?.count ?? 0,
  createdAt: a.createdAt,
});

const category = (c) =>
  c && c.categoryName
    ? {
        id: id(c),
        name: c.categoryName,
        type: c.categoryType === 'Income' ? 'income' : 'expense',
        icon: c.icon,
        color: c.color,
        isEssential: Boolean(c.isEssential),
        isFallback: Boolean(c.isFallback),
      }
    : null;

const transaction = (t) => ({
  id: id(t),
  title: t.description,
  notes: t.notes || '',
  amount: round2(t.amount),
  type: t.transactionType === 'Income' ? 'income' : 'expense',
  date: toDay(t.transactionDate),
  account: { id: id(t.accountID), name: t.accountID?.accountName || 'Deleted account' },
  category: category(t.categoryID),
});

const budget = (b, spent, range) => {
  const limit = round2(b.budgetAmount);
  const used = percent(spent, limit);
  return {
    id: id(b),
    category: category(b.categoryID),
    period: b.period,
    limit,
    spent: round2(spent),
    remaining: round2(limit - spent),
    percentUsed: used,
    alertThreshold: b.alertThreshold,
    status: spent > limit ? 'over' : used >= b.alertThreshold ? 'warning' : 'ok',
    periodStart: toDay(range.start),
    periodEnd: toDay(new Date(range.end.getTime() - 1)),
  };
};

/** What has to be saved each month to reach the target by the deadline. */
const monthlyNeeded = (remaining, daysLeft) => round2(remaining / Math.max(1, daysLeft / DAYS_PER_MONTH));

const goal = (g, today) => ({
  id: id(g),
  name: g.goalName,
  target: round2(g.targetAmount),
  saved: round2(g.currentAmount),
  remaining: round2(Math.max(0, g.targetAmount - g.currentAmount)),
  // Never rounds up to 100 before the target is really met.
  percent: Math.min(g.currentAmount >= g.targetAmount ? 100 : 99.9, percent(g.currentAmount, g.targetAmount)),
  deadline: toDay(g.deadline),
  description: g.description || '',
  isComplete: g.currentAmount >= g.targetAmount,
  daysLeft: daysBetween(today, g.deadline),
  monthlyNeeded: monthlyNeeded(Math.max(0, g.targetAmount - g.currentAmount), daysBetween(today, g.deadline)),
  contributions: [...(g.contributions || [])]
    .sort((a, b) => b.date - a.date || String(b._id).localeCompare(String(a._id)))
    .map((c) => ({ id: id(c), amount: round2(c.amount), date: toDay(c.date), note: c.note || '' })),
});

const notification = (n) => ({
  id: id(n), title: n.title, message: n.message, type: n.type, link: n.link, isRead: n.isRead, createdAt: n.createdAt,
});

/** A Book a Demo request, for the admin page. */
const demoRequest = (r) => ({
  id: id(r),
  name: r.name,
  email: r.email,
  company: r.company || '',
  preferredDate: r.preferredDate ? toDay(r.preferredDate) : null,
  message: r.message || '',
  sentAt: r.createdAt,
});

module.exports = { user, member, demoRequest, account, category, transaction, budget, goal, notification };

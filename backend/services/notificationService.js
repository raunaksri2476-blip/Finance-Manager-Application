const Notification = require('../models/Notification');
const { formatMoney } = require('../utils/money');
const { getBudgetsWithSpending } = require('./budgetService');

const money = (user, amount) => formatMoney(user.currency, amount);

/** Creates an alert once; the unique key makes repeats and races harmless. */
const notifyOnce = (userID, dedupeKey, data) =>
  Notification.updateOne({ userID, dedupeKey }, { $setOnInsert: { ...data, userID, dedupeKey } }, { upsert: true }).catch((err) => {
    if (err.code !== 11000) throw err;
  });

/** An alert that fails must never undo or fail the change that caused it. */
const quietly = async (work) => {
  try {
    await work();
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
};

const checkBudgetAlerts = (user, today, categoryIds) =>
  quietly(async () => {
    const budgets = await getBudgetsWithSpending(user._id, today, { categoryID: { $in: categoryIds } });
    await Promise.all(
      budgets.filter((b) => b.status !== 'ok').map((b) => {
        const over = b.status === 'over';
        const key = `budget:${b.id}:${b.periodStart}:${over ? 'over' : 'warning'}`;
        return notifyOnce(user._id, key, {
          title: over ? `${b.category.name} is over budget` : `${b.category.name} budget is nearly used`,
          message: over
            ? `You spent ${money(user, b.spent)} of ${money(user, b.limit)} this ${b.period === 'yearly' ? 'year' : 'month'}.`
            : `${b.percentUsed}% used. ${money(user, b.remaining)} left this ${b.period === 'yearly' ? 'year' : 'month'}.`,
          type: over ? 'danger' : 'warning',
          link: '/budgets',
        });
      })
    );
  });

const notifyGoalComplete = (user, goal) =>
  quietly(() =>
    notifyOnce(user._id, `goal:${goal._id}:${goal.targetAmount}`, {
      title: `${goal.goalName} is complete`,
      message: `You reached your target of ${money(user, goal.targetAmount)}.`,
      type: 'success',
      link: '/goals',
    })
  );

module.exports = { checkBudgetAlerts, notifyGoalComplete };

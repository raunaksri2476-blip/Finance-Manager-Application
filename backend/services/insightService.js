const { formatMoney, percent, change } = require('../utils/money');

const MAX_INSIGHTS = 4;

/** Plain-language observations, each computed from the figures passed in. Most useful first. */
const buildInsights = ({ currency, totals, expenses, budgets = [], goals = [], largest, comparedWith }) => {
  const money = (n) => formatMoney(currency, n);
  const insights = [];

  const over = budgets.filter((b) => b.status === 'over').sort((a, b) => a.remaining - b.remaining)[0];
  const near = budgets.filter((b) => b.status === 'warning').sort((a, b) => b.percentUsed - a.percentUsed)[0];
  if (over) {
    insights.push({
      tone: 'warning', link: '/budgets',
      title: `${over.category.name} is ${money(-over.remaining)} over budget`,
      detail: `${money(over.spent)} spent of ${money(over.limit)}.`,
    });
  } else if (near) {
    insights.push({
      tone: 'warning', link: '/budgets',
      title: `${near.category.name} budget is ${near.percentUsed}% used`,
      detail: `${money(near.remaining)} left for this ${near.period === 'yearly' ? 'year' : 'month'}.`,
    });
  }

  if (totals.income > 0) {
    const rate = percent(totals.net, totals.income);
    if (totals.net < 0) {
      insights.push({
        tone: 'warning', link: '/reports',
        title: `You spent ${money(-totals.net)} more than you earned`,
        detail: `${money(totals.expenses)} out against ${money(totals.income)} in.`,
      });
    } else {
      insights.push({
        tone: rate >= 20 ? 'positive' : 'neutral', link: '/reports',
        title: `You kept ${rate}% of your income`,
        detail: rate >= 20 ? `${money(totals.net)} saved so far.` : `${money(totals.net)} saved. A common target is 20%.`,
      });
    }
  }

  // Only changes that are both large in relative terms and matter to the total.
  const mover = expenses
    .map((c) => ({ ...c, diff: c.amount - c.previous, pct: change(c.amount, c.previous) }))
    .filter((c) => c.pct !== null && Math.abs(c.pct) >= 20 && Math.abs(c.diff) >= totals.expenses * 0.05)
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];
  if (mover) {
    insights.push({
      tone: mover.diff > 0 ? 'neutral' : 'positive', link: `/transactions?categoryId=${mover.id}`,
      title: `${mover.name} spending is ${mover.diff > 0 ? 'up' : 'down'} ${Math.abs(Math.round(mover.pct))}%`,
      detail: `${money(mover.amount)} against ${money(mover.previous)} ${comparedWith}.`,
    });
  }

  const goal = goals.filter((g) => !g.isComplete && g.daysLeft > 0)[0];
  if (goal) {
    insights.push({
      tone: 'neutral', link: '/goals',
      title: `${goal.name} needs ${money(goal.monthlyNeeded)} a month`,
      detail: `${money(goal.remaining)} to go, ${goal.daysLeft} ${goal.daysLeft === 1 ? 'day' : 'days'} left.`,
    });
  }

  if (largest) {
    insights.push({
      tone: 'neutral', link: `/transactions?search=${encodeURIComponent(largest.title)}`,
      title: `Largest expense: ${largest.title}`,
      detail: `${money(largest.amount)}, ${percent(largest.amount, totals.expenses)}% of spending.`,
    });
  }
  return insights.slice(0, MAX_INSIGHTS);
};

module.exports = { buildInsights };

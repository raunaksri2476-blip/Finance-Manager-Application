/** Rounds to two decimals, correcting binary floating point drift (1.005 -> 1.01). */
const round2 = (n) => {
  const value = Number(n) || 0;
  return (Math.sign(value) * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100 || 0;
};

/** Share of `whole` as a percentage with one decimal; 0 when there is no whole. */
const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

/** Percentage change against a previous value; null when there is nothing to compare with. */
const change = (current, previous) =>
  previous > 0 ? Math.round(((current - previous) / previous) * 1000) / 10 : null;

/** Mongo update pipeline that adds `delta` to `field` without accumulating float drift. */
const addMoney = (field, delta) => [{ $set: { [field]: { $round: [{ $add: [`$${field}`, delta] }, 2] } } }];

const formatMoney = (currency, amount) =>
  new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(amount);

module.exports = { formatMoney, round2, percent, change, addMoney };

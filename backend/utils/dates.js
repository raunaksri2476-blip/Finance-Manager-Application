/**
 * All financial dates are calendar dates ("2026-12-27") held as midnight UTC.
 * Ranges are half open: `start` is included, `end` is not.
 */
const DAY_MS = 86400000;

const parseDay = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const d = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value ? d : null;
};

const toDay = (date) => new Date(date).toISOString().slice(0, 10);
const addDays = (date, n) => new Date(date.getTime() + n * DAY_MS);
const monthStart = (date, offset = 0) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
const yearStart = (date, offset = 0) => new Date(Date.UTC(date.getUTCFullYear() + offset, 0, 1));
const monthKey = (date) => toDay(date).slice(0, 7);

const monthRange = (date, offset = 0) => ({ start: monthStart(date, offset), end: monthStart(date, offset + 1) });
const yearRange = (date, offset = 0) => ({ start: yearStart(date, offset), end: yearStart(date, offset + 1) });

const daysBetween = (a, b) => Math.round((b.getTime() - a.getTime()) / DAY_MS);

/**
 * The part of the previous period that lines up with `today` in the current one,
 * so a half finished month is compared with the same half of the month before.
 */
const comparableRange = (current, previous, today) => {
  if (today >= current.end) return previous;
  const elapsed = daysBetween(current.start, today) + 1;
  const end = addDays(previous.start, elapsed);
  return { start: previous.start, end: end < previous.end ? end : previous.end };
};

module.exports = {
  parseDay, toDay, addDays, monthStart, monthKey, monthRange, yearRange, daysBetween, comparableRange,
};

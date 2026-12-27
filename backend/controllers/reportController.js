const { z } = require('zod');
const { getDashboard, getPeriodReport, getSpendingPlan } = require('../services/reportService');
const { AppError } = require('../utils/http');
const { parseDay } = require('../utils/dates');

const summaryQuery = z.object({ period: z.enum(['month', 'year']).default('month'), value: z.string().optional() });
const planQuery = z.object({ months: z.coerce.number().int().min(1).max(24).default(6) });

const dashboard = async (req, res) => res.json(await getDashboard(req.user, req.today));

/** `value` is "2026-12" for a month and "2026" for a year; the current one is the default. */
const summary = async (req, res) => {
  const { period, value } = req.data;
  const anchor = value ? parseDay(period === 'year' ? `${value}-01-01` : `${value}-01`) : req.today;
  if (!anchor) throw new AppError(400, 'Choose a valid period.');
  res.json(await getPeriodReport(req.user, req.today, period, anchor));
};

const spendingPlan = async (req, res) => res.json(await getSpendingPlan(req.user, req.today, req.data.months));

module.exports = { dashboard, summary, spendingPlan, summaryQuery, planQuery };

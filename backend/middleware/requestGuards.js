const { AppError } = require('../utils/http');
const { getAllowedOrigins } = require('../config/env');
const { parseDay, toDay, daysBetween } = require('../utils/dates');
const { hasSessionCookie } = require('../utils/session');

const MAX_DEPTH = 5;
const READS = ['GET', 'HEAD', 'OPTIONS'];

/**
 * Cross-site request protection on top of the SameSite session cookie: a request
 * that changes data must come from this site or an allowed origin. Browsers always
 * say where such a request comes from, so one with a session and no origin is refused.
 */
const verifyOrigin = (req, res, next) => {
  if (READS.includes(req.method)) return next();
  const refuse = () => next(new AppError(403, 'This request came from an unknown site.'));
  const { origin } = req.headers;
  if (!origin) return hasSessionCookie(req) ? refuse() : next();
  if (getAllowedOrigins().includes(origin)) return next();
  if (req.headers['sec-fetch-site'] === 'cross-site') return refuse();
  const host = URL.canParse(origin) ? new URL(origin).host : ''; // an opaque origin ("null") has no host
  return host && [req.headers['x-forwarded-host'], req.headers.host].includes(host) ? next() : refuse();
};

/** Only JSON is read. Web forms and file uploads cannot send it, and nothing here accepts files. */
const requireJson = (req, res, next) => {
  const hasBody = Number(req.headers['content-length']) > 0 || req.headers['transfer-encoding'] !== undefined;
  if (hasBody && !req.is('application/json')) return next(new AppError(415, 'The request must be JSON.'));
  return next();
};

const isUnsafe = (value, depth = 0) => {
  if (value === null || typeof value !== 'object') return false;
  if (depth > MAX_DEPTH) return true;
  return Object.keys(value).some(
    (key) => key.includes('$') || key.includes('.') || key === '__proto__' || isUnsafe(value[key], depth + 1)
  );
};

/** Refuses names that MongoDB or JavaScript would treat as instructions. The schemas check the rest. */
const refuseOperators = (req, res, next) =>
  next(isUnsafe(req.body) || isUnsafe(req.query) ? new AppError(400, 'The request contains values that are not allowed.') : undefined);

/** "Today" on the user's calendar. Accepted only within a day of the server's date. */
const clientDay = (req, res, next) => {
  const serverToday = parseDay(toDay(new Date()));
  const claimed = parseDay(req.get('x-client-date'));
  req.today = claimed && Math.abs(daysBetween(serverToday, claimed)) <= 1 ? claimed : serverToday;
  next();
};

/** One name per submission, chosen by the browser. Sending the same one again never saves twice. */
const submissionKey = (req, res, next) => {
  const key = req.get('idempotency-key');
  if (key !== undefined && !/^[\w-]{16,64}$/.test(key)) return next(new AppError(400, 'The request could not be read.'));
  req.submissionKey = key;
  return next();
};

module.exports = { verifyOrigin, requireJson, refuseOperators, clientDay, submissionKey };

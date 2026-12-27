const { AppError } = require('../utils/http');
const { getAllowedOrigins } = require('../config/env');
const { parseDay, toDay, daysBetween } = require('../utils/dates');

/**
 * Cross-site request protection on top of the SameSite session cookie: a browser
 * request that changes data must come from this site or an allowed origin.
 */
const verifyOrigin = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const { origin } = req.headers;
  if (!origin) return next(); // not a browser request
  let host = '';
  try {
    host = new URL(origin).host;
  } catch {
    /* an opaque origin ("null") is refused below */
  }
  const ownHosts = [req.headers['x-forwarded-host'], req.headers.host];
  if (host && (ownHosts.includes(host) || getAllowedOrigins().includes(origin))) return next();
  return next(new AppError(403, 'This request came from an unknown site.'));
};

/** "Today" on the user's calendar. Accepted only within a day of the server's date. */
const clientDay = (req, res, next) => {
  const serverToday = parseDay(toDay(new Date()));
  const claimed = parseDay(req.get('x-client-date'));
  req.today = claimed && Math.abs(daysBetween(serverToday, claimed)) <= 1 ? claimed : serverToday;
  next();
};

module.exports = { verifyOrigin, clientDay };

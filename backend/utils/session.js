const jwt = require('jsonwebtoken');
const { getSessionSecret, isProduction } = require('../config/env');

const COOKIE_NAME = 'vynqro_session';
const SESSION_DAYS = 14;

const cookieOptions = {
  httpOnly: true, // scripts on the page can never read the session
  secure: isProduction,
  sameSite: 'lax',
  path: '/api',
};

const startSession = (res, user) => {
  const token = jwt.sign({ sub: String(user._id), v: user.tokenVersion || 0 }, getSessionSecret(), {
    algorithm: 'HS256',
    expiresIn: `${SESSION_DAYS}d`,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_DAYS * 86400000 });
};

const endSession = (res) => res.clearCookie(COOKIE_NAME, cookieOptions);

const readSession = (req) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) return null;
  const secret = getSessionSecret();
  try {
    return jwt.verify(token, secret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};

module.exports = { startSession, endSession, readSession };

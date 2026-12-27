const User = require('../models/User');
const { isAdmin } = require('../config/env');
const { AppError, asyncHandler } = require('../utils/http');
const { readSession } = require('../utils/session');

const signedInUser = async (req, res, stage) => {
  const session = await readSession(req, res, stage);
  req.sessionID = session?._id;
  const user = session && (await User.findById(session.userID));
  return user && user.tokenVersion === session.version ? user : null;
};

const protect = asyncHandler(async (req, res, next) => {
  req.user = await signedInUser(req, res, 'active');
  if (!req.user) throw new AppError(401, 'Please sign in to continue.', { code: 'SIGNED_OUT' });
  next();
});

/** For the second step of signing in: the password was right, nothing else is open yet. */
const awaiting = (stage) => asyncHandler(async (req, res, next) => {
  req.user = await signedInUser(req, res, stage);
  if (!req.user) throw new AppError(401, 'That took too long. Please log in again.', { code: 'LOGIN_EXPIRED' });
  next();
});

const awaitingCode = awaiting('mfa');
const awaitingEmailCode = awaiting('email');

/** After `protect`. Everyone else gets the answer for an address that does not exist. */
const adminOnly = (req, res, next) => next(isAdmin(req.user._id) ? undefined : new AppError(404, 'This address does not exist.'));

module.exports = { adminOnly, protect, awaitingCode, awaitingEmailCode };

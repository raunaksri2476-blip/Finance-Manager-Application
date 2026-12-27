const User = require('../models/User');
const { AppError, asyncHandler } = require('../utils/http');
const { readSession } = require('../utils/session');

const protect = asyncHandler(async (req, res, next) => {
  const session = readSession(req);
  const user = session && (await User.findById(session.sub));
  if (!user || user.tokenVersion !== session.v) {
    throw new AppError(401, 'Please sign in to continue.', { code: 'SIGNED_OUT' });
  }
  req.user = user;
  next();
});

module.exports = { protect };

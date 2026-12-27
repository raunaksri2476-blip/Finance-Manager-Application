const User = require('../models/User');
const { startSession } = require('../utils/session');

/** Opens a session because somebody just signed up or logged in, and notes when. */
const signIn = async (req, res, user) => {
  await startSession(req, res, user);
  await User.updateOne({ _id: user._id }, { lastLoginAt: new Date(), signupPending: false }, { timestamps: false });
};

module.exports = signIn;

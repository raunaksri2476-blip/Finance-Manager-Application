const User = require('../models/User');
const { countSecret } = require('./throttle');
const { AppError } = require('../utils/http');

/** Asks for the password again before a sensitive change, with a limit on wrong guesses. */
const requirePassword = async (userID, password, field = 'password') => {
  const clear = await countSecret(userID, 'password');
  const user = await User.findById(userID).select('+password');
  if (!(await user.matchPassword(password))) {
    throw new AppError(400, 'That password is not correct.', { fields: { [field]: 'That password is not correct.' } });
  }
  await clear();
  return user;
};

module.exports = { requirePassword };

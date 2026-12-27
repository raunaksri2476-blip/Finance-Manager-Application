const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Account = require('../models/Account');
const Budget = require('../models/Budget');
const Category = require('../models/Category');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const DEFAULT_CATEGORIES = require('../services/defaultCategories');
const { isEmailConfigured, sendPasswordReset } = require('../services/emailService');
const { withTransaction } = require('../config/db');
const { isProduction } = require('../config/env');
const { AppError } = require('../utils/http');
const { startSession, endSession } = require('../utils/session');
const serialize = require('../utils/serialize');

const MAX_FAILED_LOGINS = 10;
const LOCK_MS = 15 * 60 * 1000;
const RESET_MS = 30 * 60 * 1000;

// Compared against when the email is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString('hex'), 12);

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.data;
  if (await User.exists({ email })) {
    throw new AppError(409, 'An account with this email already exists.', { fields: { email: 'This email is already registered.' } });
  }

  const user = await withTransaction(async (session) => {
    const [created] = await User.create([{ name, email, password, phone }], { session });
    await Category.insertMany(DEFAULT_CATEGORIES.map((c) => ({ ...c, userID: created._id })), { session });
    return created;
  });

  startSession(res, user);
  res.status(201).json({ user: serialize.user(user) });
};

const loginUser = async (req, res) => {
  const { email, password } = req.data;
  const user = await User.findOne({ email }).select('+password +failedLogins +lockedUntil');

  if (user?.lockedUntil && user.lockedUntil > new Date()) {
    throw new AppError(429, 'Too many failed attempts. Please wait 15 minutes and try again.');
  }

  const matches = await bcrypt.compare(password, user?.password || DUMMY_HASH);
  if (!user || !matches) {
    if (user) {
      const updated = await User.findByIdAndUpdate(user._id, { $inc: { failedLogins: 1 } }, { returnDocument: 'after' }).select('+failedLogins');
      if (updated && updated.failedLogins >= MAX_FAILED_LOGINS) {
        await User.updateOne({ _id: user._id }, { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MS) });
      }
    }
    throw new AppError(401, 'That email and password do not match.');
  }

  if (user.failedLogins || user.lockedUntil) {
    await User.updateOne({ _id: user._id }, { failedLogins: 0, lockedUntil: null });
  }
  startSession(res, user);
  res.json({ user: serialize.user(user) });
};

const logoutUser = (req, res) => {
  endSession(res);
  res.json({ ok: true });
};

/** Signs out every device, then keeps this one signed in. */
const logoutOtherDevices = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } }, { returnDocument: 'after' });
  startSession(res, user);
  res.json({ ok: true });
};

const getUserProfile = (req, res) => res.json({ user: serialize.user(req.user) });

const updateUserProfile = async (req, res) => {
  Object.assign(req.user, req.data);
  await req.user.save();
  res.json({ user: serialize.user(req.user) });
};

const requirePassword = async (userId, password, field) => {
  const user = await User.findById(userId).select('+password');
  if (!(await user.matchPassword(password))) {
    throw new AppError(400, 'That password is not correct.', { fields: { [field]: 'That password is not correct.' } });
  }
  return user;
};

const changePassword = async (req, res) => {
  const user = await requirePassword(req.user._id, req.data.currentPassword, 'currentPassword');
  user.password = req.data.newPassword;
  user.tokenVersion += 1; // other devices have to sign in again
  await user.save();
  startSession(res, user);
  res.json({ ok: true });
};

const forgotPassword = async (req, res) => {
  if (isProduction && !isEmailConfigured()) {
    throw new AppError(503, 'Password reset emails are not available yet. Please contact support.', { code: 'EMAIL_NOT_CONFIGURED' });
  }

  const user = await User.findOne({ email: req.data.email });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await User.updateOne({ _id: user._id }, { resetTokenHash: hashToken(token), resetTokenExpires: new Date(Date.now() + RESET_MS) });
    // The link never uses the request's Host header in production: that could be forged.
    const base = process.env.APP_URL
      || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
      || (!isProduction && req.headers.origin)
      || '';
    try {
      await sendPasswordReset(user.email, `${base.replace(/\/$/, '')}/#/reset-password?token=${token}`);
    } catch (err) {
      console.error('Password reset email failed:', err.message);
    }
  }
  // The same answer either way, so nobody can test which emails are registered.
  res.json({ message: 'If that email has an account, a reset link is on its way. It works for 30 minutes.' });
};

const resetPassword = async (req, res) => {
  const user = await User.findOneAndUpdate(
    { resetTokenHash: hashToken(req.data.token), resetTokenExpires: { $gt: new Date() } },
    { resetTokenHash: null, resetTokenExpires: null },
    { returnDocument: 'after' }
  );
  if (!user) throw new AppError(400, 'This reset link has expired or was already used. Please request a new one.');

  user.password = req.data.password;
  user.tokenVersion += 1;
  user.failedLogins = 0;
  user.lockedUntil = null;
  await user.save();
  res.json({ ok: true });
};

const deleteUser = async (req, res) => {
  await requirePassword(req.user._id, req.data.password, 'password');
  await withTransaction(async (session) => {
    const userID = req.user._id;
    for (const Model of [Transaction, Budget, Goal, Notification, Account, Category]) {
      await Model.deleteMany({ userID }, { session });
    }
    await User.deleteOne({ _id: userID }, { session });
  });
  endSession(res);
  res.json({ ok: true });
};

module.exports = {
  registerUser, loginUser, logoutUser, logoutOtherDevices, getUserProfile, updateUserProfile,
  changePassword, forgotPassword, resetPassword, deleteUser,
};

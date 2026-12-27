const bcrypt = require('bcryptjs');
const { waitUntil } = require('@vercel/functions');
const User = require('../models/User');
const Account = require('../models/Account');
const Budget = require('../models/Budget');
const Category = require('../models/Category');
const Goal = require('../models/Goal');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const DEFAULT_CATEGORIES = require('../services/defaultCategories');
const { isEmailConfigured, sendPasswordReset, sendVerification } = require('../services/emailService');
const { notifySecurity } = require('../services/notificationService');
const { clearLogin, count, countLogin } = require('../services/throttle');
const { withTransaction } = require('../config/db');
const { isProduction, getAppUrl } = require('../config/env');
const { AppError } = require('../utils/http');
const { randomToken, sha256 } = require('../utils/crypto');
const refuseGuessable = require('../utils/passwordPolicy');
const { requirePassword } = require('../services/requirePassword');
const { askForEmailCode } = require('./emailCodeController');
const signIn = require('../services/signIn');
const { startSession, endSession, endAllSessions } = require('../utils/session');
const serialize = require('../utils/serialize');

const RESET_MS = 30 * 60 * 1000;
const VERIFY_MS = 24 * 60 * 60 * 1000;

// Compared against when the email is unknown, so both cases take equally long.
const DUMMY_HASH = bcrypt.hashSync(randomToken(), 12);

/** Finishes work after the answer was sent, so its duration tells the caller nothing. */
const inBackground = (label, work) =>
  waitUntil(work().catch((err) => console.error(`${label} failed:`, err.message)));

const emailTaken = () =>
  new AppError(409, 'An account with this email already exists.', { fields: { email: 'This email is already registered.' } });

const sendVerificationLink = (user, base) =>
  inBackground('Verification email', async () => {
    const token = randomToken();
    await User.updateOne({ _id: user._id }, { emailTokenHash: sha256(token), emailTokenExpires: new Date(Date.now() + VERIFY_MS) });
    await sendVerification(user.email, `${base}/#/verify-email?token=${token}`);
  });

const registerUser = async (req, res) => {
  const { name, email, password, phone } = req.data;
  refuseGuessable(password, email);
  if (await User.exists({ email, signupPending: { $ne: true } })) throw emailTaken();

  const user = await withTransaction(async (session) => {
    // A sign-up that was never confirmed must not reserve somebody's address. It holds no data yet.
    const abandoned = await User.findOneAndDelete({ email, signupPending: true }, { session });
    if (abandoned) {
      await Category.deleteMany({ userID: abandoned._id }, { session });
      await endAllSessions(abandoned._id, session);
    }
    const [created] = await User.create([{ name, email, password, phone, signupPending: isEmailConfigured() }], { session });
    await Category.insertMany(DEFAULT_CATEGORIES.map((c) => ({ ...c, userID: created._id })), { session });
    return created;
  }).catch((err) => {
    throw err.code === 11000 ? emailTaken() : err;
  });

  if (isEmailConfigured() && (await askForEmailCode(req, res, user))) {
    res.status(201).json({ needsEmailCode: true });
    return;
  }
  await signIn(req, res, user);
  res.status(201).json({ user: serialize.user(user) });
};

const loginUser = async (req, res) => {
  const { email, password } = req.data;
  const clear = await countLogin(req, email);
  const user = await User.findOne({ email }).select('+password');
  const matches = await bcrypt.compare(password, user?.password || DUMMY_HASH);
  if (!user || !matches) throw new AppError(401, 'That email and password do not match.');
  await clear();

  if (user.mfaEnabled) {
    await startSession(req, res, user, 'mfa');
    res.json({ needsCode: true });
    return;
  }
  // Only for confirmed addresses and new sign-ups. Older accounts may have a mistyped address, which would lock them out.
  if (isEmailConfigured() && (user.emailVerified || user.signupPending) && (await askForEmailCode(req, res, user))) {
    res.json({ needsEmailCode: true });
    return;
  }
  await signIn(req, res, user);
  res.json({ user: serialize.user(user) });
};

const logoutUser = async (req, res) => {
  await endSession(req, res);
  res.json({ ok: true });
};

/** Signs out every device, then keeps this one signed in. */
const logoutOtherDevices = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { tokenVersion: 1 } }, { returnDocument: 'after' });
  await endAllSessions(user._id);
  await startSession(req, res, user);
  res.json({ ok: true });
};

const getUserProfile = (req, res) => res.json({ user: serialize.user(req.user) });

const updateUserProfile = async (req, res) => {
  const { name, phone, currency, dateFormat } = req.data;
  req.user.set(Object.fromEntries(Object.entries({ name, phone, currency, dateFormat }).filter(([, v]) => v !== undefined)));
  await req.user.save();
  res.json({ user: serialize.user(req.user) });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.data;
  const user = await requirePassword(req.user._id, currentPassword, 'currentPassword');
  refuseGuessable(newPassword, user.email, 'newPassword');
  user.password = newPassword;
  user.tokenVersion += 1; // other devices have to sign in again
  await user.save();
  await endAllSessions(user._id);
  await startSession(req, res, user);
  await notifySecurity(user, 'Your password was changed', 'Other devices were signed out.');
  res.json({ ok: true });
};

const changeEmail = async (req, res) => {
  const { email, password } = req.data;
  const user = await requirePassword(req.user._id, password);
  const previous = user.email;
  if (email === previous) throw new AppError(400, 'This is already your email.', { fields: { email: 'This is already your email.' } });
  if (await User.exists({ email })) throw emailTaken();
  user.email = email;
  user.emailVerified = false;
  user.emailTokenHash = null;
  user.resetTokenHash = null; // a link sent to the old address must not work any more
  user.tokenVersion += 1;
  await user.save().catch((err) => {
    throw err.code === 11000 ? emailTaken() : err;
  });
  if (isEmailConfigured()) sendVerificationLink(user, getAppUrl(req));
  await endAllSessions(user._id);
  await startSession(req, res, user);
  await notifySecurity(user, 'Your email was changed', 'You now log in with your new address. Other devices were signed out.', previous);
  res.json({ user: serialize.user(user) });
};

const resendVerification = async (req, res) => {
  if (!isEmailConfigured() && isProduction) {
    throw new AppError(503, 'Confirmation emails are not available yet.', { code: 'EMAIL_NOT_CONFIGURED' });
  }
  if (!req.user.emailVerified) sendVerificationLink(req.user, getAppUrl(req));
  res.json({ ok: true });
};

const verifyEmail = async (req, res) => {
  const user = await User.findOneAndUpdate(
    { emailTokenHash: sha256(req.data.token), emailTokenExpires: { $gt: new Date() } },
    { emailVerified: true, emailTokenHash: null, emailTokenExpires: null }
  );
  if (!user) throw new AppError(400, 'This link has expired or was already used. You can request a new one in Settings.');
  res.json({ ok: true });
};

const forgotPassword = async (req, res) => {
  if (isProduction && !isEmailConfigured()) {
    throw new AppError(503, 'Password reset emails are not available yet. Please contact support.', { code: 'EMAIL_NOT_CONFIGURED' });
  }
  const { email } = req.data;
  const base = getAppUrl(req);
  inBackground('Password reset email', async () => {
    const user = await User.findOne({ email });
    if (!user) return;
    await count(`reset-email:${email}`, 3, 60, 'Too many reset emails for one address'); // no flooding of a mailbox
    const token = randomToken();
    await User.updateOne({ _id: user._id }, { resetTokenHash: sha256(token), resetTokenExpires: new Date(Date.now() + RESET_MS) });
    await sendPasswordReset(user.email, `${base}/#/reset-password?token=${token}`);
  });
  // The same answer after the same time, so nobody can test which emails are registered.
  res.json({ message: 'If that email has an account, a reset link is on its way. It works for 30 minutes.' });
};

const resetPassword = async (req, res) => {
  const { token, password } = req.data;
  const valid = { resetTokenHash: sha256(token), resetTokenExpires: { $gt: new Date() } };
  const expired = () => new AppError(400, 'This reset link has expired or was already used. Please request a new one.');

  // A refused password must not use up the link.
  const candidate = await User.findOne(valid);
  if (!candidate) throw expired();
  refuseGuessable(password, candidate.email);

  const user = await User.findOneAndUpdate(valid, { resetTokenHash: null, resetTokenExpires: null }, { returnDocument: 'after' });
  if (!user) throw expired();
  user.password = password;
  user.tokenVersion += 1;
  user.emailVerified = true; // the link arrived at this address
  user.signupPending = false;
  await user.save();
  await endAllSessions(user._id);
  await clearLogin(req, user.email);
  await notifySecurity(user, 'Your password was reset', 'It was changed with a link sent to your email. Every device was signed out.');
  res.json({ ok: true });
};

const deleteUser = async (req, res) => {
  await requirePassword(req.user._id, req.data.password);
  await withTransaction(async (session) => {
    const userID = req.user._id;
    for (const Model of [Transaction, Budget, Goal, Notification, Account, Category]) {
      await Model.deleteMany({ userID }, { session });
    }
    await endAllSessions(userID, session);
    await User.deleteOne({ _id: userID }, { session });
  });
  await endSession(req, res);
  res.json({ ok: true });
};

module.exports = {
  registerUser, loginUser, logoutUser, logoutOtherDevices, getUserProfile, updateUserProfile, changePassword, changeEmail,
  resendVerification, verifyEmail, forgotPassword, resetPassword, deleteUser,
};

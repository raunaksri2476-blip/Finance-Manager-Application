const crypto = require('crypto');
const Session = require('../models/Session');
const User = require('../models/User');
const { sendLoginCode } = require('../services/emailService');
const { count, countSecret } = require('../services/throttle');
const signIn = require('../services/signIn');
const { AppError } = require('../utils/http');
const { keyedHash } = require('../utils/crypto');
const { startSession } = require('../utils/session');
const serialize = require('../utils/serialize');

const CODE_MS = 10 * 60 * 1000;

const hashCode = (user, code) => keyedHash(`email-code:${user._id}:${code}`);

/** Sends a new code and returns what a session has to remember about it. */
const issueCode = async (user) => {
  await count(`code-email:${user.email}`, 8, 60, 'Too many codes were sent to this address. Please try again in an hour.');
  const code = String(crypto.randomInt(1000000)).padStart(6, '0');
  try {
    await sendLoginCode(user.email, code);
  } catch (err) {
    console.error('Login code email failed:', err.message);
    return null;
  }
  return { codeHash: hashCode(user, code), codeExpires: new Date(Date.now() + CODE_MS) };
};

/**
 * Opens a session that waits for a code sent by email. When the email provider fails,
 * the password alone signs in, as it did before codes existed: an outage or a wrong
 * setting must not lock everybody out. People who need more use an authenticator app,
 * which never depends on email.
 */
const askForEmailCode = async (req, res, user) => {
  const issued = await issueCode(user);
  if (!issued) return false;
  await startSession(req, res, user, 'email', issued);
  return true;
};

const finishEmailLogin = async (req, res) => {
  const clear = await countSecret(req.user._id, 'email-code');
  // Removed as it is read, so two requests cannot share one code.
  const used = await Session.updateOne(
    { _id: req.sessionID, stage: 'email', codeHash: hashCode(req.user, req.data.code), codeExpires: { $gt: new Date() } },
    { codeHash: null }
  );
  if (!used.modifiedCount) {
    throw new AppError(400, 'That code is not correct.', { fields: { code: 'That code is wrong or has expired. Use the newest one.' } });
  }
  await clear();
  // The code arrived, so the address belongs to this person. Not if it was changed meanwhile.
  const user = await User.findOneAndUpdate(
    { _id: req.user._id, email: req.user.email, tokenVersion: req.user.tokenVersion },
    { emailVerified: true, emailTokenHash: null, emailTokenExpires: null },
    { returnDocument: 'after' }
  );
  if (!user) throw new AppError(401, 'Please log in again.', { code: 'LOGIN_EXPIRED' });
  await signIn(req, res, user);
  res.json({ user: serialize.user(user) });
};

const resendEmailCode = async (req, res) => {
  const issued = await issueCode(req.user);
  if (!issued) throw new AppError(503, 'We could not send the email. Please go back and log in again.');
  await Session.updateOne({ _id: req.sessionID, stage: 'email' }, issued);
  res.json({ ok: true });
};

module.exports = { askForEmailCode, finishEmailLogin, resendEmailCode };

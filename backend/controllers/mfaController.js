const crypto = require('crypto');
const User = require('../models/User');
const { countSecret } = require('../services/throttle');
const { notifySecurity } = require('../services/notificationService');
const { AppError } = require('../utils/http');
const { decrypt, encrypt, sha256 } = require('../utils/crypto');
const { endAllSessions, startSession } = require('../utils/session');
const { matchStep, newSecret, setupLink, toBase32 } = require('../utils/totp');
const { requirePassword } = require('../services/requirePassword');
const signIn = require('../services/signIn');
const serialize = require('../utils/serialize');

const RECOVERY_CODES = 10;

const wrongCode = () => new AppError(400, 'That code is not correct.', { fields: { code: 'That code is not correct. Try the newest one.' } });

/** Accepts a code once. Works on the database directly, so two requests cannot share one code. */
const useCode = async (user, code) => {
  const clear = await countSecret(user._id, 'mfa');
  if (code.length === 6) {
    const { mfaSecret } = await User.findById(user._id).select('+mfaSecret');
    const step = mfaSecret && matchStep(decrypt(mfaSecret, String(user._id)), code);
    const used = step && (await User.updateOne({ _id: user._id, mfaLastStep: { $lt: step } }, { mfaLastStep: step }));
    if (!used?.modifiedCount) throw wrongCode();
  } else {
    const left = await User.findOneAndUpdate(
      { _id: user._id, mfaRecoveryHashes: sha256(code) },
      { $pull: { mfaRecoveryHashes: sha256(code) } },
      { returnDocument: 'after' }
    ).select('+mfaRecoveryHashes');
    if (!left) throw wrongCode();
    await notifySecurity(user, 'A recovery code was used', `Someone logged in or changed two-step login with a recovery code. ${left.mfaRecoveryHashes.length} are left.`);
  }
  await clear();
};

/** The second step of signing in. */
const finishLogin = async (req, res) => {
  await useCode(req.user, req.data.code);
  await signIn(req, res, req.user);
  res.json({ user: serialize.user(req.user) });
};

/** Creates a key for the authenticator app. It does nothing until a first code confirms it. */
const setup = async (req, res) => {
  if (req.user.mfaEnabled) throw new AppError(409, 'Two-step login is already on.');
  await requirePassword(req.user._id, req.data.password);
  const secret = newSecret();
  await User.updateOne({ _id: req.user._id }, { mfaPendingSecret: encrypt(secret, String(req.user._id)) });
  res.json({ secret, link: setupLink(secret, req.user.email) });
};

const enable = async (req, res) => {
  const clear = await countSecret(req.user._id, 'mfa');
  const { mfaPendingSecret } = await User.findById(req.user._id).select('+mfaPendingSecret');
  if (!mfaPendingSecret) throw new AppError(409, 'Please start the setup again.');
  const step = matchStep(decrypt(mfaPendingSecret, String(req.user._id)), req.data.code);
  if (!step) throw wrongCode();

  const codes = Array.from({ length: RECOVERY_CODES }, () => toBase32(crypto.randomBytes(10)).toLowerCase());
  const user = await User.findOneAndUpdate(
    { _id: req.user._id, mfaEnabled: false, mfaPendingSecret },
    {
      $set: { mfaEnabled: true, mfaSecret: mfaPendingSecret, mfaPendingSecret: null, mfaLastStep: step, mfaRecoveryHashes: codes.map(sha256) },
      $inc: { tokenVersion: 1 },
    },
    { returnDocument: 'after' }
  );
  if (!user) throw new AppError(409, 'Please start the setup again.');
  await clear();
  await endAllSessions(user._id);
  await startSession(req, res, user);
  await notifySecurity(user, 'Two-step login is on', 'Logging in now needs a code from your authenticator app. Other devices were signed out.');
  // Shown once. Only hashes are kept.
  res.json({ user: serialize.user(user), recoveryCodes: codes.map((c) => c.match(/.{4}/g).join('-')) });
};

const disable = async (req, res) => {
  if (!req.user.mfaEnabled) throw new AppError(409, 'Two-step login is already off.');
  await requirePassword(req.user._id, req.data.password);
  await useCode(req.user, req.data.code);
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { mfaEnabled: false, mfaSecret: null, mfaPendingSecret: null, mfaLastStep: 0, mfaRecoveryHashes: [] },
    { returnDocument: 'after' }
  );
  await notifySecurity(user, 'Two-step login is off', 'Logging in needs only your password again.');
  res.json({ user: serialize.user(user) });
};

module.exports = { finishLogin, setup, enable, disable };

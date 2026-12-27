const mongoose = require('mongoose');

/** One signed-in browser. Only hashes of its tokens are kept, so a database leak opens no session. */
const sessionSchema = new mongoose.Schema({
  userID: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  // "mfa" means the password was right and the authenticator code is still missing,
  // "email" that a code sent by email is.
  stage: { type: String, enum: ['mfa', 'email', 'active'], required: true },
  codeHash: { type: String, default: null },
  codeExpires: { type: Date, default: null },
  // Must equal the user's tokenVersion.
  version: { type: Number, required: true },
  tokenHash: { type: String, required: true },
  rotatedAt: { type: Date, required: true },
  // The replacement token that was sent, until the browser uses it.
  nextHash: { type: String, default: null },
  nextIssuedAt: { type: Date, default: null },
  // The token before the current one. Seeing it late means that somebody copied it.
  previousHash: { type: String, default: null },
  previousUntil: { type: Date, default: null },
  lastSeenAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Session', sessionSchema);

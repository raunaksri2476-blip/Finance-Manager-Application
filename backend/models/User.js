const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const BCRYPT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, select: false },
    phone: { type: String, default: '', maxlength: 20 },
    currency: { type: String, default: 'INR' },
    dateFormat: { type: String, default: 'DD/MM/YYYY' },
    // Raising this number signs the user out of every device.
    tokenVersion: { type: Number, default: 0 },
    // Set when somebody signs up or logs in. Empty for accounts that have not logged in since this was added.
    lastLoginAt: { type: Date, default: null },
    // Signed up, but never got in: the code sent to the address is still missing. Signing up again replaces it.
    signupPending: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    emailTokenHash: { type: String, default: null, select: false },
    emailTokenExpires: { type: Date, default: null, select: false },
    mfaEnabled: { type: Boolean, default: false },
    // Encrypted authenticator keys: the one in use and one that is being set up.
    mfaSecret: { type: String, default: null, select: false },
    mfaPendingSecret: { type: String, default: null, select: false },
    // Time step of the last accepted code, so a code works only once.
    mfaLastStep: { type: Number, default: 0, select: false },
    mfaRecoveryHashes: { type: [String], default: [], select: false },
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpires: { type: Date, default: null, select: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, BCRYPT_ROUNDS);
  }
});

userSchema.methods.matchPassword = function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.index({ resetTokenHash: 1 }, { sparse: true });
userSchema.index({ emailTokenHash: 1 }, { sparse: true });

module.exports = mongoose.model('User', userSchema);

const COMMON_PASSWORDS = require('./commonPasswords');
const { AppError } = require('./http');

/** Refuses passwords that attackers try first. Length and characters are checked by the schema. */
const refuseGuessable = (password, email, field = 'password') => {
  const lower = password.toLowerCase();
  const name = email.split('@')[0];
  const isPersonal = lower.includes('vynqro') || (name.length > 3 && lower.includes(name));
  if (COMMON_PASSWORDS.has(lower) || new Set(lower).size < 4 || isPersonal) {
    const message = isPersonal ? 'Do not use your email or the name VYNQRO in the password.' : 'This password is too easy to guess. Choose another one.';
    throw new AppError(400, message, { fields: { [field]: message } });
  }
};

module.exports = refuseGuessable;

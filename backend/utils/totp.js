const crypto = require('crypto');

/** Time-based codes (RFC 6238) as every authenticator app makes them: SHA-1, 6 digits, 30 seconds. */
const STEP_SECONDS = 30;
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

const toBase32 = (bytes) => {
  let bits = '';
  for (const byte of bytes) bits += byte.toString(2).padStart(8, '0');
  return bits.match(/.{1,5}/g).map((chunk) => ALPHABET[parseInt(chunk.padEnd(5, '0'), 2)]).join('');
};

const fromBase32 = (text) => {
  const bits = [...text].map((c) => ALPHABET.indexOf(c).toString(2).padStart(5, '0')).join('');
  return Buffer.from((bits.match(/.{8}/g) || []).map((byte) => parseInt(byte, 2)));
};

const newSecret = () => toBase32(crypto.randomBytes(20));
const stepAt = (ms) => Math.floor(ms / 1000 / STEP_SECONDS);

const codeAt = (secret, step) => {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const mac = crypto.createHmac('sha1', fromBase32(secret)).update(counter).digest();
  const offset = mac[mac.length - 1] & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1e6).padStart(6, '0');
};

/** The time step that `code` belongs to, or null. One step either way allows for slow clocks. */
const matchStep = (secret, code, now = Date.now()) => {
  const current = stepAt(now);
  const found = [current, current - 1, current + 1].filter((step) =>
    crypto.timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code))
  );
  return found.length ? found[0] : null;
};

const setupLink = (secret, email) =>
  `otpauth://totp/${encodeURIComponent(`VYNQRO:${email}`)}?secret=${secret}&issuer=VYNQRO&algorithm=SHA1&digits=6&period=${STEP_SECONDS}`;

module.exports = { newSecret, codeAt, stepAt, matchStep, setupLink, toBase32 };

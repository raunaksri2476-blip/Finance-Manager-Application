const crypto = require('crypto');
const { getDataKeys } = require('../config/env');

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const randomToken = () => crypto.randomBytes(32).toString('hex');

const sameHash = (a, b) => Boolean(a && b) && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** A lookup key that cannot be turned back into the email or address it stands for. */
const keyedHash = (value) => crypto.createHmac('sha256', getDataKeys().database).update(value).digest('hex');

/**
 * AES-256-GCM. The result names the key that was used, so values stay readable after
 * DATA_ENCRYPTION_KEY is added. `context` ties a value to its owner: moved to another
 * user it no longer opens.
 */
const encrypt = (text, context) => {
  const keys = getDataKeys();
  const name = keys.environment ? 'environment' : 'database';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keys[name], iv).setAAD(Buffer.from(context));
  const data = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [name, iv.toString('base64'), cipher.getAuthTag().toString('base64'), data.toString('base64')].join(':');
};

const decrypt = (value, context) => {
  const [name, iv, tag, data] = value.split(':');
  const key = getDataKeys()[name];
  if (!key) throw new Error(`The ${name} encryption key is not available`);
  const decipher = crypto
    .createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64'), { authTagLength: 16 })
    .setAAD(Buffer.from(context))
    .setAuthTag(Buffer.from(tag, 'base64'));
  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8');
};

module.exports = { sha256, randomToken, sameHash, keyedHash, encrypt, decrypt };

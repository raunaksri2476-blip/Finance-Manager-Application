const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const isServerless = Boolean(process.env.VERCEL);
const isProduction = process.env.NODE_ENV === 'production' || isServerless;

const DATA_DIR = path.join(__dirname, '..', 'data');

let cachedSecret = null;

/**
 * Production must supply JWT_SECRET. In development a random secret is created
 * once and kept in the git-ignored data folder, so sessions survive restarts.
 */
const getJwtSecret = () => {
  if (cachedSecret) return cachedSecret;

  const fromEnv = process.env.JWT_SECRET;
  if (fromEnv && fromEnv.length >= 32) {
    cachedSecret = fromEnv;
    return cachedSecret;
  }
  if (isProduction) {
    const err = new Error('JWT_SECRET is missing or shorter than 32 characters');
    err.code = 'CONFIG_MISSING';
    throw err;
  }

  const file = path.join(DATA_DIR, 'dev-jwt-secret');
  try {
    cachedSecret = fs.readFileSync(file, 'utf8').trim();
  } catch {
    cachedSecret = crypto.randomBytes(48).toString('hex');
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(file, cachedSecret, { mode: 0o600 });
  }
  return cachedSecret;
};

const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || '';

/** Extra browser origins allowed to call the API, comma separated. */
const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

module.exports = { isProduction, DATA_DIR, getJwtSecret, getMongoUri, getAllowedOrigins };

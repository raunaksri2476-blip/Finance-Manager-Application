const crypto = require('crypto');
const path = require('path');

const isServerless = Boolean(process.env.VERCEL);
const isProduction = process.env.NODE_ENV === 'production' || isServerless;

const DATA_DIR = path.join(__dirname, '..', 'data');

const configError = (message) => Object.assign(new Error(message), { code: 'CONFIG_MISSING' });

let dataKeys = null;

const derive = (value) => Buffer.from(crypto.hkdfSync('sha256', value, '', 'vynqro-data', 32));

/**
 * Loads the keys that protect stored values, once per process. A random key is
 * created on first use and kept in the database, so every server instance shares
 * it. DATA_ENCRYPTION_KEY adds one that lives outside the database, and new values
 * then use that one.
 */
const loadDataKeys = async (db) => {
  if (dataKeys) return;
  const fromEnv = process.env.DATA_ENCRYPTION_KEY;
  if (fromEnv && fromEnv.length < 32) throw configError('DATA_ENCRYPTION_KEY is shorter than 32 characters');

  const secrets = db.collection('server_secrets');
  try {
    // Only the first of several simultaneous starts creates the key.
    await secrets.updateOne(
      { _id: 'data' },
      { $setOnInsert: { value: crypto.randomBytes(48).toString('hex'), createdAt: new Date() } },
      { upsert: true, writeConcern: { w: 'majority' } }
    );
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  dataKeys = {
    database: derive((await secrets.findOne({ _id: 'data' })).value),
    environment: fromEnv ? derive(fromEnv) : null,
  };
};

const getDataKeys = () => {
  if (!dataKeys) throw new Error('The data keys are not loaded yet');
  return dataKeys;
};

const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || '';

/** Extra browser origins allowed to call the API, comma separated. Anything but a plain https origin is ignored. */
const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter((o) => URL.canParse(o) && new URL(o).origin === o && (!isProduction || o.startsWith('https://')));

/** The public address for links in emails. Never taken from a request in production: that could be forged. */
const getAppUrl = (req) =>
  (
    process.env.APP_URL
    || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
    || (!isProduction && req.headers.origin)
    || ''
  ).replace(/\/$/, '');

/**
 * People who may open the admin page, named by user id. Never by email: addresses are not
 * confirmed, so anyone could sign up with one. The list lives outside the database and no
 * request can change it. Without it there is no admin.
 */
const isAdmin = (userID) =>
  (process.env.ADMIN_USER_IDS || '').split(',').map((v) => v.trim().toLowerCase()).filter(Boolean).includes(String(userID));

module.exports = {
  isAdmin, isServerless, isProduction, DATA_DIR, configError, loadDataKeys, getDataKeys, getMongoUri, getAllowedOrigins, getAppUrl,
};

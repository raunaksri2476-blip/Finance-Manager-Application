const crypto = require('crypto');
const path = require('path');

const isServerless = Boolean(process.env.VERCEL);
const isProduction = process.env.NODE_ENV === 'production' || isServerless;

const DATA_DIR = path.join(__dirname, '..', 'data');

let sessionSecret = null;

/**
 * Finds the key that signs sessions, once per process, after the database is
 * connected. JWT_SECRET wins when it is set. Otherwise a random key is created on
 * first use and kept in the database, so every server instance shares it, sessions
 * survive releases, and nobody has to handle the value.
 */
const loadSessionSecret = async (db) => {
  if (sessionSecret) return;
  const fromEnv = process.env.JWT_SECRET;
  if (fromEnv) {
    if (fromEnv.length < 32) {
      const err = new Error('JWT_SECRET is shorter than 32 characters');
      err.code = 'CONFIG_MISSING';
      throw err;
    }
    sessionSecret = fromEnv;
    return;
  }

  const secrets = db.collection('server_secrets');
  try {
    // Only the first of several simultaneous starts creates the key.
    await secrets.updateOne(
      { _id: 'session' },
      { $setOnInsert: { value: crypto.randomBytes(48).toString('hex'), createdAt: new Date() } },
      { upsert: true, writeConcern: { w: 'majority' } }
    );
  } catch (err) {
    if (err.code !== 11000) throw err;
  }
  sessionSecret = (await secrets.findOne({ _id: 'session' })).value;
};

const getSessionSecret = () => {
  if (!sessionSecret) throw new Error('The session key is not loaded yet');
  return sessionSecret;
};

const getMongoUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || '';

/** Extra browser origins allowed to call the API, comma separated. */
const getAllowedOrigins = () =>
  (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

module.exports = { isProduction, DATA_DIR, loadSessionSecret, getSessionSecret, getMongoUri, getAllowedOrigins };

const { attachDatabasePool } = require('@vercel/functions');
const mongoose = require('mongoose');
const { isProduction, getMongoUri, loadSessionSecret } = require('./env');

mongoose.set('strictQuery', true);

let connecting = null;
let canUseTransactions = false;

const hasDatabaseName = (uri) => /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);

const connect = async () => {
  let uri = getMongoUri();
  if (!uri) {
    if (isProduction) {
      const err = new Error('MONGODB_URI is not set');
      err.code = 'CONFIG_MISSING';
      throw err;
    }
    uri = await require('./devDatabase').startDevDatabase();
  }

  await mongoose.connect(uri, {
    // A connection string without a database name would otherwise use one called "test".
    ...(!hasDatabaseName(uri) && { dbName: process.env.VERCEL_ENV === 'preview' ? 'vynqro_preview' : 'vynqro' }),
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
    maxIdleTimeMS: 60000,
  });
  // Closes idle connections before Vercel suspends the function, so they never pile up.
  if (process.env.VERCEL) attachDatabasePool(mongoose.connection.getClient());

  // Multi-document transactions need a replica set (every Atlas cluster is one).
  const hello = await mongoose.connection.db.admin().command({ hello: 1 });
  canUseTransactions = Boolean(hello.setName) || hello.msg === 'isdbgrid';
  if (!canUseTransactions) {
    console.warn('MongoDB is a standalone server: balance updates run without transactions.');
  }
  await loadSessionSecret(mongoose.connection.db);
  return mongoose.connection;
};

/** Connects once per process and reuses the connection between requests. */
const connectDB = async () => {
  if (!connecting) {
    connecting = connect().catch((err) => {
      connecting = null; // let the next request try again
      throw err;
    });
  }
  return connecting;
};

/** Runs `work(session)` atomically when the server supports it. */
const withTransaction = async (work) => {
  if (!canUseTransactions) return work(undefined);
  return mongoose.connection.transaction((session) => work(session));
};

module.exports = connectDB;
module.exports.withTransaction = withTransaction;

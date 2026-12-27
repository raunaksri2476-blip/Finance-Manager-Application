const { attachDatabasePool } = require('@vercel/functions');
const mongoose = require('mongoose');
const { isProduction, configError, getMongoUri, loadDataKeys } = require('./env');

mongoose.set('strictQuery', true);
mongoose.set('maxTimeMS', 10000); // no single query may hold the database longer

let connecting = null;
let canUseTransactions = false;

const hasDatabaseName = (uri) => /^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);

const connect = async () => {
  let uri = getMongoUri();
  if (!uri) {
    if (isProduction) throw configError('MONGODB_URI is not set');
    uri = await require('./devDatabase').startDevDatabase();
  }

  // A preview never opens the real database, whatever its connection string says.
  // A connection string without a database name would otherwise use one called "test".
  const isPreview = process.env.VERCEL_ENV === 'preview';
  await mongoose.connect(uri, {
    ...((isPreview || !hasDatabaseName(uri)) && { dbName: isPreview ? 'vynqro_preview' : 'vynqro' }),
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
    // Without transactions a crash could leave a balance that does not match its records.
    if (isProduction) throw configError('MongoDB must be a replica set in production');
    console.warn('MongoDB is a standalone server: balance updates run without transactions.');
  }
  await loadDataKeys(mongoose.connection.db);
  // The unique indexes are part of the protection against duplicates, so a failure must be visible.
  Promise.all(Object.values(mongoose.models).map((m) => m.init())).catch((err) => console.error('Index creation failed:', err.message));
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

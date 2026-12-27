const fs = require('fs');
const path = require('path');
const { DATA_DIR } = require('./env');

const PORT = Number(process.env.DEV_DB_PORT) || 27027;

/**
 * Local development without a MongoDB installation: runs a real MongoDB server
 * whose files live in backend/data/mongo, so data survives restarts.
 * Never used in production.
 */
const startDevDatabase = async () => {
  const { MongoMemoryReplSet } = require('mongodb-memory-server');
  const dbPath = path.join(DATA_DIR, 'mongo');
  fs.mkdirSync(dbPath, { recursive: true });

  console.log('MONGODB_URI is not set. Starting the local development database...');
  const server = await MongoMemoryReplSet.create({
    replSet: { count: 1, name: 'vynqro-dev', storageEngine: 'wiredTiger' },
    instanceOpts: [{ port: PORT, dbPath, storageEngine: 'wiredTiger' }],
    // Pinned: a newer server may refuse to open the files of an existing local database.
    binary: {
      version: '7.0.24',
      downloadDir: process.env.MONGOMS_DOWNLOAD_DIR || path.join(DATA_DIR, 'mongodb-binaries'),
    },
  });

  const stop = async () => {
    await server.stop({ doCleanup: false });
    process.exit(0);
  };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);

  return server.getUri('vynqro');
};

module.exports = { startDevDatabase };

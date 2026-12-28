process.env.NODE_ENV = 'test';
for (const name of ['DATA_ENCRYPTION_KEY', 'RESEND_API_KEY', 'EMAIL_FROM', 'GMAIL_USER', 'GMAIL_APP_PASSWORD', 'CORS_ORIGINS', 'VERCEL']) delete process.env[name];

const mongoose = require('mongoose');

let server;
let memory;
let base;

/** Starts the API on a throwaway database (or TEST_MONGODB_URI when it is set). */
const start = async () => {
  let uri = process.env.TEST_MONGODB_URI;
  if (!uri) {
    const { MongoMemoryReplSet } = require('mongodb-memory-server');
    memory = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
    uri = memory.getUri('vynqro_test');
  }
  if (!/test/.test(uri)) throw new Error('Tests erase the database, so its name must contain "test".');
  process.env.MONGODB_URI = uri;
  await mongoose.connect(uri);
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await require('../config/db')();
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
  await new Promise((resolve) => {
    server = require('../server').listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}/api`;
};

const stop = async () => {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await memory?.stop();
};

let addresses = 0;
/** A browser-like client with its own address, session cookie and Origin header. */
const client = () => {
  let cookie = '';
  addresses += 1;
  const address = `10.0.${addresses >> 8}.${addresses & 255}`;
  const call = async (method, path, body, headers = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json', origin: base.replace('/api', ''), 'x-forwarded-for': address, ...(cookie && { cookie }), ...headers,
      },
      body: body === undefined || typeof body === 'string' ? body : JSON.stringify(body),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    const text = await res.text();
    let data = text;
    try { data = JSON.parse(text); } catch { /* CSV */ }
    return { status: res.status, data, headers: res.headers };
  };
  return {
    get: (p, h) => call('GET', p, undefined, h),
    post: (p, b = {}, h) => call('POST', p, b, h),
    put: (p, b = {}, h) => call('PUT', p, b, h),
    del: (p, b, h) => call('DELETE', p, b, h),
    get cookie() { return cookie; },
    set cookie(v) { cookie = v; },
  };
};

let counter = 0;
/** Registers a fresh user with one account and handy category ids. */
const newUser = async (balance = 1000) => {
  const c = client();
  counter += 1;
  c.email = `user${counter}@example.com`;
  c.password = 'correct-horse-1';
  await c.post('/auth/register', { name: `User ${counter}`, email: c.email, password: c.password });
  c.account = (await c.post('/accounts', { name: 'Main', type: 'Bank Account', balance })).data.account;
  const { categories } = (await c.get('/categories')).data;
  c.category = (name, type = 'expense') => categories.find((x) => x.name === name && x.type === type).id;
  c.add = (over = {}) =>
    c.post('/transactions', {
      title: 'Test', amount: 100, type: 'expense', accountId: c.account.id, categoryId: c.category('Food'), date: day(), ...over,
    });
  c.balance = async (id = c.account.id) => (await c.get('/accounts')).data.accounts.find((a) => a.id === id).balance;
  return c;
};

const day = (offset = 0) => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);

/** Moves the clock of one stored session back, as if that much time had passed. */
const age = (c, fields) => mongoose.connection.collection('sessions').updateOne(
  { _id: new mongoose.Types.ObjectId(c.cookie.split('=')[1].slice(0, 24)) },
  { $set: Object.fromEntries(Object.entries(fields).map(([k, ms]) => [k, new Date(Date.now() - ms)])) }
);

const until = async (check) => {
  for (let i = 0; i < 100; i += 1) {
    const found = await check();
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error('Waited too long');
};

module.exports = { age, until, start, stop, client, newUser, day };

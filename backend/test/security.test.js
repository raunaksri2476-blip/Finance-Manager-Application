const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const { start, stop, client, newUser, day } = require('./helpers');

const collection = (name) => mongoose.connection.collection(name);

before(start);
after(stop);

describe('injection and malicious input', () => {
  test('query operators never reach the database', async () => {
    const c = await newUser();
    for (const value of [{ $gt: '' }, { $ne: null }, { $regex: '.*' }, ['a@example.com'], { $where: 'sleep(5000)' }]) {
      assert.equal((await client().post('/auth/login', { email: value, password: c.password })).status, 400);
      assert.equal((await client().post('/auth/login', { email: c.email, password: value })).status, 400);
      assert.equal((await client().post('/auth/reset-password', { token: value, password: 'long-enough-77' })).status, 400);
      assert.equal((await c.add({ accountId: value })).status, 400);
    }
    for (const query of ['categoryId[$ne]=x', 'type[$ne]=income', 'search[$regex]=.*', 'accountId=a&accountId=b', '$where=1']) {
      assert.equal((await c.get(`/transactions?${query}`)).status, 400, query);
    }
    assert.equal((await c.put('/accounts/%7B%22$ne%22:null%7D', { name: 'x' })).status, 404);
  });

  test('SQL and script text is stored as plain text and returned as JSON only', async () => {
    const c = await newUser();
    const texts = ["'; DROP TABLE users; --", '<script>alert(1)</script>', '"><img src=x onerror=alert(1)>', '{{7*7}}', '$balance'];
    for (const title of texts) assert.equal((await c.add({ title, amount: 1, notes: title })).status, 201);
    const { data, headers } = await c.get('/transactions');
    assert.deepEqual(data.transactions.map((t) => t.title).sort(), [...texts].sort());
    assert.match(headers.get('content-type'), /application\/json/);
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.match(headers.get('content-security-policy'), /default-src 'none'/);
    assert.equal(await c.balance(), 995);
  });

  test('prototype pollution, deep nesting and oversized bodies are refused', async () => {
    const c = await newUser();
    assert.equal((await c.put('/auth/profile', '{"__proto__":{"isAdmin":true},"name":"x"}')).status, 400);
    assert.equal({}.isAdmin, undefined);
    assert.equal((await c.put('/auth/profile', '['.repeat(20000) + ']'.repeat(20000))).status, 400);
    assert.equal((await c.put('/auth/profile', { name: 'x'.repeat(60000) })).status, 413);
    assert.equal((await c.put('/auth/profile', '{broken')).status, 400);
    assert.equal((await c.put('/transactions/%E0%A4%A', {})).status, 400);
    assert.equal((await c.del('/transactions/%E0%A4%A')).status, 400);
  });

  test('extra fields cannot set protected values', async () => {
    const [c, other] = [await newUser(), await newUser()];
    const otherId = (await other.get('/auth/me')).data.user.id;
    await c.put('/auth/profile', { name: 'Eve', role: 'admin', tokenVersion: 99, mfaEnabled: true, emailVerified: true, email: other.email, password: 'x' });
    const { user } = (await c.get('/auth/me')).data;
    assert.deepEqual([user.name, user.email, user.mfaEnabled, user.emailVerified, user.role], ['Eve', c.email, false, false, undefined]);
    await c.post('/accounts', { name: 'Mine', type: 'Cash', balance: 1, userID: otherId, _id: 'f'.repeat(24) });
    assert.equal((await other.get('/accounts')).data.accounts.length, 1);
    await c.put(`/accounts/${c.account.id}`, { userID: otherId });
    assert.equal((await c.get('/accounts')).data.accounts.length, 2);
  });

  test('forms and file uploads are refused', async () => {
    const c = await newUser();
    const form = '--x\r\nContent-Disposition: form-data; name="f"; filename="a.html"\r\n\r\n<script>1</script>\r\n--x--';
    assert.equal((await c.post('/transactions', form, { 'content-type': 'multipart/form-data; boundary=x' })).status, 415);
    assert.equal((await c.post('/accounts', '{"name":"x","type":"Cash","balance":0}', { 'content-type': 'text/plain' })).status, 415);
    assert.equal((await c.post('/accounts', 'name=x', { 'content-type': 'application/x-www-form-urlencoded' })).status, 415);
  });

  test('the server calls only its two email providers, and never one from a request', () => {
    const root = path.join(__dirname, '..');
    const files = ['config', 'controllers', 'middleware', 'models', 'routes', 'services', 'utils'].flatMap((dir) =>
      fs.readdirSync(path.join(root, dir)).map((f) => path.join(root, dir, f))
    );
    const calls = files.flatMap((f) => fs.readFileSync(f, 'utf8').match(/\b(fetch|https?\.(get|request)|axios\w*)\(.*/g) || []);
    assert.deepEqual(calls, ["fetch('https://api.resend.com/emails', {"]);
    const hosts = files.flatMap((f) => fs.readFileSync(f, 'utf8').match(/\bhost: .*/g) || []);
    assert.deepEqual(hosts, ["host: 'smtp.gmail.com',"]);
  });
});

describe('cross-site requests', () => {
  test('changes need this site as their origin', async () => {
    const c = await newUser();
    const body = { name: 'X', type: 'Cash', balance: 0 };
    for (const origin of ['https://evil.example', 'null', 'http://127.0.0.1.evil.example', '']) {
      assert.equal((await c.post('/accounts', body, { origin })).status, 403, origin);
    }
    assert.equal((await c.post('/accounts', body, { 'sec-fetch-site': 'cross-site' })).status, 403);
    assert.equal((await c.del('/auth/me', { password: c.password }, { origin: 'https://evil.example' })).status, 403);
    assert.equal((await c.post('/auth/logout', {}, { origin: 'https://evil.example' })).status, 403);
    assert.equal((await client().post('/auth/login', { email: c.email, password: c.password }, { origin: 'https://evil.example' })).status, 403);
    assert.equal((await c.get('/accounts')).data.accounts.length, 1);
  });

  test('other sites get no permission to read answers', async () => {
    const { headers } = await (await newUser()).get('/accounts', { origin: 'https://evil.example' });
    assert.equal(headers.get('access-control-allow-origin'), null);
    assert.equal(headers.get('access-control-allow-credentials'), null);
    assert.equal(headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.equal(headers.get('cache-control'), 'no-store');
    assert.equal(headers.get('x-powered-by'), null);
  });
});

describe('financial integrity', () => {
  test('the same submission is saved once, even when sent at the same moment', async () => {
    const c = await newUser(1000);
    const headers = { 'idempotency-key': 'a1b2c3d4e5f6a7b8c9d0' };
    const body = { title: 'Rent', amount: 100, type: 'expense', accountId: c.account.id, categoryId: c.category('Food'), date: day() };
    const results = await Promise.all(Array.from({ length: 8 }, () => c.post('/transactions', body, headers)));
    assert.ok(results.every((r) => r.status === 201), JSON.stringify(results.map((r) => r.status)));
    assert.equal(new Set(results.map((r) => r.data.transaction.id)).size, 1);
    assert.equal(await c.balance(), 900);
    assert.equal((await c.post('/transactions', { ...body, amount: 5 }, headers)).status, 409);
    assert.equal((await c.post('/transactions', body, { 'idempotency-key': 'short' })).status, 400);
    // The key belongs to one user only.
    const d = await newUser(1000);
    await d.post('/transactions', { ...body, accountId: d.account.id, categoryId: d.category('Food') }, headers);
    assert.equal(await d.balance(), 900);
  });

  test('a repeated goal contribution counts once', async () => {
    const c = await newUser();
    const { goal } = (await c.post('/goals', { name: 'Trip', target: 1000, deadline: day(60) })).data;
    const url = `/goals/${goal.id}/contributions`;
    const headers = { 'idempotency-key': 'contribution-key-0001' };
    const results = await Promise.all(Array.from({ length: 5 }, () => c.post(url, { amount: 50 }, headers)));
    assert.ok(results.every((r) => r.status === 201 && r.data.goal.saved === 50));
    assert.equal((await c.post(url, { amount: 60 }, headers)).status, 409);
    assert.equal((await c.post(url, { amount: 60 })).data.goal.saved, 110);
  });

  test('parallel edits and deletes of one transaction keep the balance right', async () => {
    const c = await newUser(1000);
    const { id } = (await c.add({ amount: 100 })).data.transaction;
    await Promise.all([10, 20, 30, 40].map((amount) => c.put(`/transactions/${id}`, { amount })));
    const { amount } = (await c.get('/transactions')).data.transactions[0];
    assert.equal(await c.balance(), 1000 - amount);
    const deleted = await Promise.all(Array.from({ length: 4 }, () => c.del(`/transactions/${id}`)));
    assert.equal(deleted.filter((r) => r.status === 200).length, 1);
    assert.equal(await c.balance(), 1000);
  });

  test('an old form cannot overwrite a newer balance', async () => {
    const c = await newUser(1000);
    await c.add({ amount: 100 });
    assert.equal((await c.put(`/accounts/${c.account.id}`, { name: 'Renamed', balance: 1200, previousBalance: 1000 })).status, 409);
    assert.equal(await c.balance(), 900);
    assert.equal((await c.put(`/accounts/${c.account.id}`, { balance: 950, previousBalance: 900 })).status, 200);
    assert.equal(await c.balance(), 950);
  });
});

describe('isolation in the data layer', () => {
  test('a query without an owner is refused', async () => {
    const { Transaction, Account } = mongoose.models;
    await assert.rejects(Transaction.find({}), /without a userID/);
    await assert.rejects(Account.findById('f'.repeat(24)), /without a userID/);
    await assert.rejects(Account.updateMany({}, { balance: 0 }), /without a userID/);
    await assert.rejects(Transaction.deleteMany({ amount: 5 }), /without a userID/);
    await assert.rejects(Transaction.aggregate([{ $group: { _id: null } }]), /without a userID/);
  });

  test('names of foreign records never appear, even if a reference were wrong', async () => {
    const [a, b] = [await newUser(), await newUser()];
    const { id } = (await a.add()).data.transaction;
    await collection('transactions').updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: { accountID: new mongoose.Types.ObjectId(b.account.id) } }
    );
    assert.equal((await a.get('/transactions')).data.transactions[0].account.name, 'Deleted account');
  });

  test('reports, notifications, exports and contributions stay with their owner', async () => {
    const [a, b] = [await newUser(), await newUser()];
    await a.add({ title: 'Private-A' });
    await a.post('/budgets', { categoryId: a.category('Food'), limit: 50 });
    const { goal } = (await a.post('/goals', { name: 'Trip', target: 100, saved: 10, deadline: day(9) })).data;
    const alert = (await a.get('/notifications')).data.notifications[0];
    assert.ok(alert);
    assert.equal((await b.put(`/notifications/${alert.id}/read`)).status, 404);
    assert.equal((await b.del(`/goals/${goal.id}/contributions/${goal.contributions[0].id}`)).status, 404);
    for (const url of ['/reports/dashboard', '/reports/summary', '/transactions/export', '/notifications', '/budgets', '/goals', '/transactions?search=Private']) {
      const text = JSON.stringify((await b.get(url)).data);
      assert.ok(!text.includes('Private-A') && !text.includes('Trip') && !text.includes(a.account.id), url);
    }
    assert.equal((await b.post('/budgets', { categoryId: a.category('Food'), limit: 50 })).status, 400);
  });
});

test('no secrets, default logins or tokens in code that is deployed', () => {
  const root = path.join(__dirname, '..', '..');
  const read = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true, recursive: true })
      .filter((f) => f.isFile() && /\.(js|ts|tsx|json|html|css)$/.test(f.name) && !/node_modules|[\\/]data|dist|android/.test(f.parentPath))
      .map((f) => [path.join(f.parentPath, f.name), fs.readFileSync(path.join(f.parentPath, f.name), 'utf8')]);
  const secret = /eyJ[\w-]{15,}\.[\w-]{15,}|sb_secret_|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|mongodb(\+srv)?:\/\/[^\s'"]*:[^\s'"]*@|\bre_\w{20,}|BEGIN [A-Z ]*PRIVATE KEY/;
  for (const [name, text] of [...read(path.join(root, 'backend')), ...read(path.join(root, 'frontend', 'src'))]) {
    if (name === __filename) continue; // the pattern itself
    assert.doesNotMatch(text, secret, name);
  }
  for (const [name, text] of read(path.join(root, 'frontend', 'src'))) {
    assert.doesNotMatch(text, /(local|session)Storage\.setItem\([^)]*(token|session_id|password|secret)/i, name);
    assert.doesNotMatch(text, /dangerouslySetInnerHTML|\.innerHTML|\beval\(/, name);
  }
});

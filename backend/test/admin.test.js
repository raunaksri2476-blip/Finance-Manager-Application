const { test, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { start, stop, client, newUser } = require('./helpers');
const { codeAt, stepAt } = require('../utils/totp');

const idOf = async (c) => (await c.get('/auth/me')).data.user.id;
const newAdmin = async () => {
  const c = await newUser();
  process.env.ADMIN_USER_IDS = ` ${await idOf(c)} ,`;
  return c;
};
const list = async (c, query = '') => (await c.get(`/admin/users${query}`)).data;
const find = async (admin, c) => (await list(admin, `?search=${encodeURIComponent(c.email)}`)).members.find((m) => m.email === c.email);
const forgetLogin = async (c) => mongoose.connection.collection('users').updateOne({ email: c.email }, { $unset: { lastLoginAt: '' } });

before(start);
after(stop);
afterEach(() => { delete process.env.ADMIN_USER_IDS; });

test('without a configured id nobody is an admin', async () => {
  const c = await newUser();
  for (const value of [undefined, '', ' , ', 'undefined', 'null']) {
    if (value === undefined) delete process.env.ADMIN_USER_IDS;
    else process.env.ADMIN_USER_IDS = value;
    assert.equal((await c.get('/admin/users')).status, 404);
    assert.equal((await c.get('/auth/me')).data.user.isAdmin, false);
  }
});

test('only the admin opens the list; others see an address that does not exist', async () => {
  const admin = await newAdmin();
  const other = await newUser();
  assert.equal((await admin.get('/admin/users')).status, 200);
  assert.equal((await admin.get('/auth/me')).data.user.isAdmin, true);
  assert.equal((await client().get('/admin/users')).status, 401);
  const refused = await other.get('/admin/users');
  assert.deepEqual([refused.status, refused.data], [404, (await other.get('/nothing-here')).data]);
});

test('nobody can make themselves an admin', async () => {
  const admin = await newAdmin();
  const c = await newUser();
  await c.put('/auth/profile', { name: 'Eve', isAdmin: true, role: 'admin', id: await idOf(admin), _id: await idOf(admin) });
  assert.equal((await c.get('/admin/users')).status, 404);
  const eve = client();
  await eve.post('/auth/register', { name: 'Eve', email: 'eve@example.com', password: 'correct-horse-1', isAdmin: true, _id: await idOf(admin) });
  assert.equal((await eve.get('/admin/users')).status, 404);
});

test('taking over the freed email address of the admin opens nothing', async () => {
  const admin = await newAdmin();
  const old = admin.email;
  assert.equal((await admin.put('/auth/email', { email: 'moved@example.com', password: admin.password })).status, 200);
  const impostor = client();
  assert.equal((await impostor.post('/auth/register', { name: 'X', email: old, password: 'correct-horse-1' })).status, 201);
  assert.equal((await impostor.get('/admin/users')).status, 404);
  assert.equal((await admin.get('/admin/users')).status, 200);
});

test('a login that still lacks its code, or was ended, opens nothing', async () => {
  const admin = await newAdmin();
  const { secret } = (await admin.post('/auth/mfa/setup', { password: admin.password })).data;
  await admin.post('/auth/mfa/enable', { code: codeAt(secret, stepAt(Date.now())) });
  const half = client();
  assert.deepEqual((await half.post('/auth/login', { email: admin.email, password: admin.password })).data, { needsCode: true });
  assert.equal((await half.get('/admin/users')).status, 401);
  const { cookie } = admin;
  await admin.post('/auth/logout');
  admin.cookie = cookie;
  assert.equal((await admin.get('/admin/users')).status, 401);
});

test('shows only names, emails and dates', async () => {
  const admin = await newAdmin();
  const { members } = await list(admin);
  for (const m of members) assert.deepEqual(Object.keys(m).sort(), ['email', 'id', 'joinedAt', 'lastLoginAt', 'name']);
});

test('signing up and logging in are recorded, other activity is not', async () => {
  const admin = await newAdmin();
  const c = await newUser();
  const joined = await find(admin, c);
  assert.ok(Math.abs(new Date(joined.lastLoginAt) - new Date(joined.joinedAt)) < 5000);

  await forgetLogin(c);
  assert.equal((await find(admin, c)).lastLoginAt, null);
  await client().post('/auth/login', { email: c.email, password: 'wrong-password-1' });
  await c.post('/auth/logout-others');
  await c.put('/auth/change-password', { currentPassword: c.password, newPassword: 'another-good-one-7' });
  assert.equal((await find(admin, c)).lastLoginAt, null);

  await client().post('/auth/login', { email: c.email, password: 'another-good-one-7' });
  assert.ok(Date.now() - new Date((await find(admin, c)).lastLoginAt) < 5000);
});

test('with two-step login only the finished login counts', async () => {
  const admin = await newAdmin();
  const c = await newUser();
  const { secret } = (await c.post('/auth/mfa/setup', { password: c.password })).data;
  const { recoveryCodes } = (await c.post('/auth/mfa/enable', { code: codeAt(secret, stepAt(Date.now())) })).data;
  await forgetLogin(c);
  const d = client();
  await d.post('/auth/login', { email: c.email, password: c.password });
  assert.equal((await find(admin, c)).lastLoginAt, null);
  assert.equal((await d.post('/auth/login/code', { code: recoveryCodes[0] })).status, 200);
  assert.ok((await find(admin, c)).lastLoginAt);
});

test('sorting, search, counts and pages', async () => {
  const admin = await newAdmin();
  const users = mongoose.connection.collection('users');
  const old = new Date('2020-01-01');
  await users.insertMany(Array.from({ length: 60 }, (_, i) => ({
    name: `Old (${i})`, email: `old${i}@test.example`, password: 'x', createdAt: old, updatedAt: old,
  })));
  const first = await list(admin);
  assert.equal(first.total, await users.countDocuments());
  assert.equal(first.joinedThisWeek, first.total - 60);
  assert.equal(first.members.length, 50);
  assert.equal(first.hasMore, true);
  assert.notEqual(first.members[0].joinedAt, old.toISOString());
  const second = await list(admin, '?page=2');
  const ids = new Set([...first.members, ...second.members].map((m) => m.id));
  assert.equal(ids.size, first.members.length + second.members.length);

  assert.equal((await list(admin, `?search=${encodeURIComponent('old (7)')}`)).matching, 1);
  assert.equal((await list(admin, '?search=.*')).matching, 0);
  assert.equal((await list(admin, '?sort=login')).members[0].lastLoginAt !== null, true);
  for (const bad of ['?sort=password', '?page=0', '?search[$ne]=x', '?page=1&page=2']) {
    assert.equal((await admin.get(`/admin/users${bad}`)).status, 400, bad);
  }
});

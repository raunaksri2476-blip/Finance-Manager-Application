const { test, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { start, stop, client, newUser, day } = require('./helpers');

const saved = () => mongoose.connection.collection('demorequests');
const newAdmin = async () => {
  const c = await newUser();
  process.env.ADMIN_USER_IDS = (await c.get('/auth/me')).data.user.id;
  return c;
};
const form = (over = {}) => ({ name: 'Asha', email: 'Asha@Example.com ', company: 'Acme', preferredDate: day(3), message: 'Hello', ...over });

before(start);
after(stop);
afterEach(async () => {
  delete process.env.ADMIN_USER_IDS;
  await saved().deleteMany({});
  await mongoose.connection.collection('counters').deleteMany({});
});

test('a visitor sends a request and the admin reads and deletes it', async () => {
  const sent = await client().post('/demo-requests', form());
  assert.deepEqual([sent.status, sent.data], [201, { ok: true }]);
  assert.equal((await client().post('/demo-requests', { name: 'Ben', email: 'ben@example.com', company: '', preferredDate: '', message: '' })).status, 201);

  const admin = await newAdmin();
  const { requests, total } = (await admin.get('/admin/demo-requests')).data;
  assert.equal(total, 2);
  assert.equal(requests[0].name, 'Ben');
  assert.equal(requests[0].preferredDate, null);
  const { id, sentAt, ...rest } = requests[1];
  assert.ok(sentAt);
  assert.deepEqual(rest, { name: 'Asha', email: 'asha@example.com', company: 'Acme', preferredDate: day(3), message: 'Hello' });

  assert.equal((await admin.del(`/admin/demo-requests/${id}`)).status, 200);
  assert.equal((await admin.del(`/admin/demo-requests/${id}`)).status, 404);
  assert.equal((await admin.del('/admin/demo-requests/nonsense')).status, 404);
  assert.equal((await admin.get('/admin/demo-requests')).data.total, 1);
});

test('nobody else reads or deletes requests', async () => {
  await client().post('/demo-requests', form());
  const { _id } = await saved().findOne();
  await newAdmin();
  const other = await newUser();
  for (const [c, status] of [[client(), 401], [other, 404]]) {
    assert.equal((await c.get('/admin/demo-requests')).status, status);
    assert.equal((await c.del(`/admin/demo-requests/${_id}`)).status, status);
    assert.notEqual((await c.get('/demo-requests')).status, 200);
  }
  assert.equal(await saved().countDocuments(), 1);
});

test('bad input is refused and unknown fields are dropped', async () => {
  const c = client();
  const bad = [
    { name: '' }, { name: 'x'.repeat(81) }, { email: 'nope' }, { email: { $ne: null } }, { message: 'x'.repeat(1001) },
    { preferredDate: day(-5) }, { preferredDate: day(500) }, { preferredDate: 'soon' },
  ];
  for (const over of bad) assert.equal((await c.post('/demo-requests', form(over))).status, 400, JSON.stringify(over).slice(0, 60));
  assert.equal(await saved().countDocuments(), 0);
  await c.post('/demo-requests', form({ createdAt: '2001-01-01', isAdmin: true }));
  const doc = await saved().findOne();
  assert.equal(doc.isAdmin, undefined);
  assert.ok(Date.now() - doc.createdAt < 5000);
});

test('other sites and web forms cannot send it', async () => {
  const c = client();
  assert.equal((await c.post('/demo-requests', form(), { origin: 'https://evil.example' })).status, 403);
  assert.equal((await c.post('/demo-requests', 'name=x', { 'Content-Type': 'application/x-www-form-urlencoded' })).status, 415);
  assert.equal(await saved().countDocuments(), 0);
});

test('the same submission is saved once', async () => {
  const c = client();
  const key = { 'Idempotency-Key': 'a'.repeat(32) };
  const answers = await Promise.all([1, 2, 3].map(() => c.post('/demo-requests', form(), key)));
  assert.deepEqual(answers.map((a) => a.status), [201, 201, 201]);
  assert.equal(await saved().countDocuments(), 1);
});

test('floods are stopped, from one address and from many', async () => {
  const c = client();
  for (let i = 0; i < 10; i += 1) assert.equal((await c.post('/demo-requests', form())).status, 201);
  const refused = await c.post('/demo-requests', form());
  assert.equal(refused.status, 429);
  assert.ok(Number(refused.headers.get('retry-after')) > 0);

  await mongoose.connection.collection('counters').updateMany({}, { $set: { count: 300 } });
  assert.equal((await client().post('/demo-requests', form())).status, 429);
  assert.equal(await saved().countDocuments(), 10);
});

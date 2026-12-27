const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { age, start, stop, client, newUser, until } = require('./helpers');
const { codeAt, matchStep, stepAt } = require('../utils/totp');

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const collection = (name) => mongoose.connection.collection(name);
const login = async (c, email = c.email, password = c.password) => c.post('/auth/login', { email, password });
const withCookie = (cookie) => Object.assign(client(), { cookie });

before(start);
after(stop);

describe('sessions', () => {
  test('logging out ends the session on the server, not only in the browser', async () => {
    const c = await newUser();
    const stolen = withCookie(c.cookie);
    assert.equal((await stolen.get('/auth/me')).status, 200);
    await c.post('/auth/logout');
    assert.equal((await stolen.get('/auth/me')).status, 401);
  });

  test('a session planted before login is not continued', async () => {
    const attacker = await newUser();
    const victim = withCookie(attacker.cookie);
    const planted = attacker.cookie;
    const target = await newUser();
    await login(victim, target.email, target.password);
    assert.notEqual(victim.cookie.slice(0, 40), planted.slice(0, 40));
    assert.equal((await withCookie(planted).get('/auth/me')).status, 401);
    const invented = withCookie(`vynqro_session=${'a'.repeat(24)}.${'b'.repeat(64)}`);
    assert.equal((await invented.get('/auth/me')).status, 401);
    const right = await login(invented, target.email, target.password);
    assert.ok(!right.headers.get('set-cookie').includes('b'.repeat(64)));
  });

  test('only hashes of tokens are stored', async () => {
    const c = await newUser();
    const [, token] = c.cookie.split('.');
    assert.ok(!JSON.stringify(await collection('sessions').find().toArray()).includes(token));
  });

  test('sessions end after a day without use and after a week in any case', async () => {
    const idle = await newUser();
    await age(idle, { lastSeenAt: 25 * HOUR });
    assert.equal((await idle.get('/auth/me')).status, 401);
    const old = await newUser();
    await age(old, { expiresAt: MINUTE });
    assert.equal((await old.get('/auth/me')).status, 401);
  });

  test('tokens rotate, and reuse of a replaced one ends the session', async () => {
    const c = await newUser();
    const first = c.cookie;
    await age(c, { rotatedAt: 16 * MINUTE });
    // Several requests at once: one hands out the new token, all of them work.
    const parallel = await Promise.all(Array.from({ length: 5 }, () => withCookie(first).get('/auth/me')));
    assert.ok(parallel.every((r) => r.status === 200));
    const issued = parallel.map((r) => r.headers.get('set-cookie')).filter(Boolean);
    assert.equal(issued.length, 1);
    // The answer with the new token may get lost, so the old one still works until the new one is used.
    assert.equal((await withCookie(first).get('/auth/me')).status, 200);
    const current = withCookie(issued[0].split(';')[0]);
    assert.notEqual(current.cookie, first);
    assert.equal((await current.get('/auth/me')).status, 200);
    assert.equal((await withCookie(first).get('/auth/me')).status, 200); // still within a minute
    await age(current, { previousUntil: 1 });
    assert.equal((await withCookie(first).get('/auth/me')).status, 401); // a thief replays it
    assert.equal((await current.get('/auth/me')).status, 401); // and the session is gone for everybody
  });

  test('a new token that never arrived is replaced by another one', async () => {
    const c = await newUser();
    const first = c.cookie;
    await age(c, { rotatedAt: 16 * MINUTE });
    await withCookie(first).get('/auth/me');
    await age(c, { nextIssuedAt: 2 * MINUTE });
    const again = await withCookie(first).get('/auth/me');
    assert.equal(again.status, 200);
    assert.equal((await withCookie(again.headers.get('set-cookie').split(';')[0]).get('/auth/me')).status, 200);
  });

  test('signing out other devices ends them and keeps this one', async () => {
    const c = await newUser();
    const other = client();
    await login(other, c.email, c.password);
    assert.equal((await c.post('/auth/logout-others')).status, 200);
    assert.equal((await other.get('/auth/me')).status, 401);
    assert.equal((await c.get('/auth/me')).status, 200);
  });
});

describe('two-step login', () => {
  const enable = async (c) => {
    const { secret } = (await c.post('/auth/mfa/setup', { password: c.password })).data;
    const done = await c.post('/auth/mfa/enable', { code: codeAt(secret, stepAt(Date.now())) });
    assert.equal(done.status, 200);
    return { secret, recoveryCodes: done.data.recoveryCodes };
  };
  const forgetLastCode = (c) => collection('users').updateOne({ email: c.email }, { $set: { mfaLastStep: 0 } });

  test('codes match the published test values', () => {
    const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // RFC 6238, appendix B
    for (const [seconds, code] of [[59, '287082'], [1111111109, '081804'], [1234567890, '005924'], [20000000000, '353130']]) {
      assert.equal(codeAt(secret, stepAt(seconds * 1000)), code);
      assert.equal(matchStep(secret, code, seconds * 1000 + 30000), stepAt(seconds * 1000));
      assert.equal(matchStep(secret, code, seconds * 1000 + 90000), null);
    }
  });

  test('the password alone opens nothing', async () => {
    const c = await newUser();
    const other = client();
    await login(other, c.email, c.password);
    const { secret } = await enable(c);
    assert.equal((await other.get('/auth/me')).status, 401); // older sessions ended
    assert.equal((await c.get('/auth/me')).data.user.mfaEnabled, true);

    const d = client();
    assert.deepEqual((await login(d, c.email, c.password)).data, { needsCode: true });
    for (const url of ['/auth/me', '/accounts', '/transactions', '/reports/dashboard']) assert.equal((await d.get(url)).status, 401, url);
    assert.equal((await d.post('/auth/mfa/disable', { password: c.password, code: '000000' })).status, 401);
    assert.equal((await d.post('/auth/login/code', { code: '000000' })).status, 400);

    const code = codeAt(secret, stepAt(Date.now()));
    assert.equal((await d.post('/auth/login/code', { code })).status, 400); // already used to turn it on
    await forgetLastCode(c);
    const twin = client();
    await login(twin, c.email, c.password);
    const both = await Promise.all([d.post('/auth/login/code', { code }), twin.post('/auth/login/code', { code })]);
    assert.deepEqual(both.map((r) => r.status).sort(), [200, 400]); // one code, one login
  });

  test('codes cannot be guessed', async () => {
    const c = await newUser();
    const { secret } = await enable(c);
    await forgetLastCode(c);
    for (let i = 0; i < 10; i += 1) {
      const d = client(); // a new address and a new login each time
      await login(d, c.email, c.password);
      await d.post('/auth/login/code', { code: '000000' });
    }
    const d = client();
    await login(d, c.email, c.password);
    assert.equal((await d.post('/auth/login/code', { code: codeAt(secret, stepAt(Date.now())) })).status, 429);
  });

  test('a recovery code works once', async () => {
    const c = await newUser();
    const { recoveryCodes } = await enable(c);
    assert.equal(new Set(recoveryCodes).size, 10);
    const attempt = async () => {
      const d = client();
      await login(d, c.email, c.password);
      return (await d.post('/auth/login/code', { code: recoveryCodes[0].toUpperCase() })).status;
    };
    assert.equal(await attempt(), 200);
    assert.equal(await attempt(), 400);
    assert.match((await c.get('/notifications')).data.notifications[0].message, /9 are left/);
  });

  test('keys and recovery codes are not readable in the database', async () => {
    const c = await newUser();
    const { secret, recoveryCodes } = await enable(c);
    const raw = JSON.stringify(await collection('users').findOne({ email: c.email }));
    assert.ok(!raw.includes(secret));
    assert.ok(!raw.includes(recoveryCodes[0].replace(/-/g, '')));
    assert.ok(!JSON.stringify((await c.get('/auth/me')).data).includes('Secret'));
  });

  test('turning it on needs the password, turning it off needs both', async () => {
    const c = await newUser();
    assert.equal((await c.post('/auth/mfa/setup', { password: 'wrong' })).status, 400);
    assert.equal((await c.post('/auth/mfa/enable', { code: '123456' })).status, 409);
    const { secret } = await enable(c);
    await forgetLastCode(c);
    const code = codeAt(secret, stepAt(Date.now()));
    assert.equal((await c.post('/auth/mfa/setup', { password: c.password })).status, 409);
    assert.equal((await c.post('/auth/mfa/disable', { password: 'wrong', code })).status, 400);
    assert.equal((await c.post('/auth/mfa/disable', { password: c.password, code: '000000' })).status, 400);
    assert.equal((await c.post('/auth/mfa/disable', { password: c.password, code })).status, 200);
    assert.equal((await login(client(), c.email, c.password)).data.user.mfaEnabled, false);
  });
});

describe('passwords and email', () => {
  test('refuses guessable passwords', async () => {
    const c = await newUser();
    for (const password of ['short-1', 'password123', '1234567890a', 'aaaaaaaaaaa1', 'myvynqro2026', 'nodigitshere', 'someone-2026']) {
      const res = await client().post('/auth/register', { name: 'A', email: 'someone@example.com', password });
      assert.equal(res.status, 400, password);
    }
    assert.equal((await c.put('/auth/change-password', { currentPassword: c.password, newPassword: 'password123' })).status, 400);
  });

  test('a refused password does not use up the reset link, and a reset keeps two-step login on', async (t) => {
    const c = await newUser();
    const { secret } = (await c.post('/auth/mfa/setup', { password: c.password })).data;
    await c.post('/auth/mfa/enable', { code: codeAt(secret, stepAt(Date.now())) });
    const lines = [];
    t.mock.method(console, 'log', (l) => lines.push(l));
    await client().post('/auth/forgot-password', { email: c.email });
    const [, token] = await until(() => lines.join('\n').match(/token=([a-f\d]{64})/));
    assert.ok(!JSON.stringify(await collection('users').findOne({ email: c.email })).includes(token));
    assert.equal((await client().post('/auth/reset-password', { token, password: 'password123' })).status, 400);
    assert.equal((await client().post('/auth/reset-password', { token, password: 'a-fresh-one-55' })).status, 200);
    assert.deepEqual((await login(client(), c.email, 'a-fresh-one-55')).data, { needsCode: true });
  });

  test('an expired reset link is refused', async (t) => {
    const c = await newUser();
    const lines = [];
    t.mock.method(console, 'log', (l) => lines.push(l));
    await client().post('/auth/forgot-password', { email: c.email });
    const [, token] = await until(() => lines.join('\n').match(/token=([a-f\d]{64})/));
    await collection('users').updateOne({ email: c.email }, { $set: { resetTokenExpires: new Date(Date.now() - 1) } });
    assert.equal((await client().post('/auth/reset-password', { token, password: 'a-fresh-one-55' })).status, 400);
  });

  test('email verification and a change of address', async (t) => {
    const c = await newUser();
    const lines = [];
    t.mock.method(console, 'log', (l) => lines.push(l));
    await c.post('/auth/verify-email/send');
    const [, token] = await until(() => lines.join('\n').match(/verify-email\?token=([a-f\d]{64})/));
    assert.equal((await client().post('/auth/verify-email', { token })).status, 200);
    assert.equal((await client().post('/auth/verify-email', { token })).status, 400);
    assert.equal((await c.get('/auth/me')).data.user.emailVerified, true);

    const other = client();
    await login(other, c.email, c.password);
    const taken = await newUser();
    assert.equal((await c.put('/auth/email', { email: 'new-address@example.com', password: 'wrong' })).status, 400);
    assert.equal((await c.put('/auth/email', { email: taken.email, password: c.password })).status, 409);
    const changed = await c.put('/auth/email', { email: 'new-address@example.com', password: c.password });
    assert.deepEqual([changed.status, changed.data.user.emailVerified], [200, false]);
    assert.equal((await other.get('/auth/me')).status, 401);
    assert.equal((await login(client(), c.email, c.password)).status, 401);
    assert.equal((await login(client(), 'new-address@example.com', c.password)).status, 200);
  });
});

describe('limits', () => {
  test('sign-in limits treat known and unknown emails alike', async () => {
    const c = await newUser();
    const outcomes = [];
    for (const email of [c.email, 'nobody-here@example.com']) {
      const attacker = client();
      const seen = [];
      for (let i = 0; i < 11; i += 1) {
        const r = await login(attacker, email, 'wrong-password-1');
        seen.push([r.status, r.data.message]);
      }
      outcomes.push(seen);
    }
    assert.deepEqual(outcomes[0], outcomes[1]);
    assert.equal(outcomes[0][10][0], 429);
  });

  test('parallel guesses are all counted', async () => {
    const c = await newUser();
    const attacker = client();
    const results = await Promise.all(Array.from({ length: 25 }, () => login(attacker, c.email, 'wrong-password-1')));
    assert.equal(results.filter((r) => r.status === 401).length, 10);
    assert.equal(results.filter((r) => r.status === 429).length, 15);
  });

  test('many addresses together are limited too', async () => {
    const c = await newUser();
    const results = [];
    for (let i = 0; i < 6; i += 1) {
      const attacker = client();
      results.push(...(await Promise.all(Array.from({ length: 10 }, () => login(attacker, c.email, 'wrong-password-1')))));
    }
    assert.equal(results.filter((r) => r.status === 401).length, 50);
  });

  test('registration and reset requests are limited per address', async () => {
    const c = client();
    const send = (path, body) => Promise.all(Array.from({ length: 12 }, () => c.post(path, body)));
    assert.equal((await send('/auth/register', {})).filter((r) => r.status === 429).length, 2);
    assert.equal((await send('/auth/forgot-password', {})).filter((r) => r.status === 429).length, 7);
  });

  test('one mailbox gets at most three reset emails an hour', async (t) => {
    const c = await newUser();
    const lines = [];
    t.mock.method(console, 'log', (l) => lines.push(l));
    t.mock.method(console, 'error', () => {});
    for (let i = 0; i < 6; i += 1) assert.equal((await client().post('/auth/forgot-password', { email: c.email })).status, 200);
    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal(lines.filter((l) => l.includes('reset-password')).length, 3);
  });

  test('the current password cannot be guessed from an open session', async () => {
    const c = await newUser();
    for (let i = 0; i < 10; i += 1) await c.del('/auth/me', { password: 'wrong' });
    assert.equal((await c.del('/auth/me', { password: c.password })).status, 429);
    assert.equal((await c.put('/auth/change-password', { currentPassword: c.password, newPassword: 'another-one-88' })).status, 429);
  });

  test('stored counters contain no emails or addresses', async () => {
    const ids = await collection('counters').distinct('_id');
    assert.ok(ids.length > 0 && ids.every((id) => /^[a-f\d]{64}$/.test(id)));
  });
});

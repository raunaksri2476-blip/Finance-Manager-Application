const { test, before, beforeEach, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { start, stop, client, newUser, age } = require('./helpers');
const { codeAt, stepAt } = require('../utils/totp');

const users = () => mongoose.connection.collection('users');
const password = 'correct-horse-1';
const realFetch = globalThis.fetch;
let mails;
let providerWorks;

/** Email is set up, and the provider is replaced by a list. */
const setUpEmail = () => {
  process.env.RESEND_API_KEY = 're_test';
  process.env.EMAIL_FROM = 'VYNQRO <no-reply@example.com>';
};
const removeEmail = () => {
  delete process.env.RESEND_API_KEY;
  delete process.env.EMAIL_FROM;
};
const lastCode = (to) => mails.filter((m) => m.to[0] === to).at(-1)?.subject.match(/^(\d{6}) is/)?.[1];
const wrong = (code) => String((Number(code) + 1) % 1000000).padStart(6, '0');

let n = 0;
const signUp = async (email = `code${(n += 1)}@example.com`, c = client()) => {
  const res = await c.post('/auth/register', { name: 'Asha', email, password });
  return Object.assign(c, { email, password, res });
};
const confirmed = async () => {
  const c = await signUp();
  assert.equal((await c.post('/auth/login/email-code', { code: lastCode(c.email) })).status, 200);
  return c;
};
const login = (c, email, pass = password) => c.post('/auth/login', { email, password: pass });

before(async () => {
  await start();
  globalThis.fetch = async (url, options) => {
    if (!String(url).startsWith('https://api.resend.com/')) return realFetch(url, options);
    if (!providerWorks) return new Response('{}', { status: 403 });
    mails.push(JSON.parse(options.body));
    return new Response('{}', { status: 200 });
  };
});
beforeEach(() => {
  mails = [];
  providerWorks = true;
  setUpEmail();
});
after(async () => {
  globalThis.fetch = realFetch;
  removeEmail();
  await stop();
});

describe('codes by email', () => {
  test('signing up opens nothing until the code is typed', async () => {
    const c = await signUp();
    assert.deepEqual([c.res.status, c.res.data], [201, { needsEmailCode: true }]);
    for (const url of ['/auth/me', '/accounts', '/reports/dashboard']) assert.equal((await c.get(url)).status, 401, url);
    assert.equal((await c.post('/auth/login/code', { code: lastCode(c.email) })).status, 401); // not the app's step
    assert.equal((await c.post('/auth/login/email-code', { code: wrong(lastCode(c.email)) })).status, 400);
    const { status, data } = await c.post('/auth/login/email-code', { code: lastCode(c.email) });
    assert.deepEqual([status, data.user.emailVerified, data.user.emailCodes], [200, true, true]);
    assert.equal((await c.get('/auth/me')).status, 200);
  });

  test('logging in needs a new code each time, and a code works once', async () => {
    const c = await confirmed();
    const first = lastCode(c.email);
    const d = client();
    assert.deepEqual((await login(d, c.email)).data, { needsEmailCode: true });
    const code = lastCode(c.email);
    if (first !== code) assert.equal((await d.post('/auth/login/email-code', { code: first })).status, 400);
    const stage = d.cookie;
    const both = await Promise.all([1, 2].map(() => {
      const twin = client();
      twin.cookie = stage;
      return twin.post('/auth/login/email-code', { code });
    }));
    assert.equal(both.filter((r) => r.status === 200).length, 1);
  });

  test('a code only works in the browser that asked for it', async () => {
    const c = await confirmed();
    const [thief, owner] = [client(), client()];
    await login(thief, c.email);
    await login(owner, c.email);
    const code = lastCode(c.email);
    if (mails.at(-2).subject !== mails.at(-1).subject) assert.equal((await thief.post('/auth/login/email-code', { code })).status, 400);
    assert.equal((await client().post('/auth/login/email-code', { code })).status, 401);
    assert.equal((await owner.post('/auth/login/email-code', { code })).status, 200);
  });

  test('codes expire, are stored only as hashes and can be replaced', async () => {
    const c = await signUp();
    const old = lastCode(c.email);
    assert.ok(!JSON.stringify(await mongoose.connection.collection('sessions').find().toArray()).includes(`"${old}"`));
    await age(c, { codeExpires: 1 });
    assert.equal((await c.post('/auth/login/email-code', { code: old })).status, 400);
    assert.equal((await c.post('/auth/login/email-code/send')).status, 200);
    assert.equal((await c.post('/auth/login/email-code', { code: lastCode(c.email) })).status, 200);
  });

  test('codes cannot be guessed, and one mailbox cannot be flooded', async () => {
    const c = await confirmed();
    const d = client();
    await login(d, c.email);
    const code = lastCode(c.email);
    for (let i = 0; i < 10; i += 1) await d.post('/auth/login/email-code', { code: wrong(code) });
    assert.equal((await d.post('/auth/login/email-code', { code })).status, 429);

    const e = await confirmed();
    mails = [];
    const seen = [];
    for (let i = 0; i < 9; i += 1) seen.push((await login(client(), e.email)).status);
    assert.equal(mails.length, 7); // the eighth was the sign-up
    assert.deepEqual(seen.slice(-2), [429, 429]); // reaching the limit never opens the account
  });

  test('a wrong password sends nothing', async () => {
    const c = await confirmed();
    mails = [];
    assert.equal((await login(client(), c.email, 'wrong-password-1')).status, 401);
    assert.equal(mails.length, 0);
  });

  test('an authenticator app takes the place of the email', async () => {
    const c = await confirmed();
    const { secret } = (await c.post('/auth/mfa/setup', { password })).data;
    assert.equal((await c.post('/auth/mfa/enable', { code: codeAt(secret, stepAt(Date.now())) })).status, 200);
    mails = [];
    const d = client();
    assert.deepEqual((await login(d, c.email)).data, { needsCode: true });
    assert.equal(mails.length, 0);
    assert.equal((await d.post('/auth/login/email-code', { code: '123456' })).status, 401);
    providerWorks = false; // an outage does not weaken it
    assert.deepEqual((await login(client(), c.email)).data, { needsCode: true });
  });
});

describe('nobody is locked out', () => {
  test('without an email service everything works as before', async () => {
    removeEmail();
    const c = await newUser();
    assert.equal((await login(client(), c.email)).data.user.emailCodes, false);
  });

  test('accounts from before stay open, and codes start once the address is confirmed', async () => {
    removeEmail();
    const c = await newUser();
    setUpEmail();
    const { user } = (await login(client(), c.email)).data;
    assert.deepEqual([user.emailVerified, user.canVerifyEmail, user.emailCodes], [false, true, false]);
    await users().updateOne({ email: c.email }, { $set: { emailVerified: true } });
    assert.deepEqual((await login(client(), c.email)).data, { needsEmailCode: true });
    removeEmail(); // turned off again
    assert.equal((await login(client(), c.email)).data.user.email, c.email);
  });

  test('when the provider refuses, signing up and logging in still work', async (t) => {
    t.mock.method(console, 'error', () => {});
    const c = await confirmed();
    providerWorks = false;
    assert.equal((await login(client(), c.email)).data.user.email, c.email);
    const d = await signUp();
    assert.deepEqual([d.res.status, d.res.data.user.emailVerified], [201, false]);
    assert.equal((await d.get('/auth/me')).status, 200);
  });
});

describe('unfinished sign-ups', () => {
  test('do not reserve an address, and the first code dies with them', async () => {
    const squatter = await signUp();
    const old = lastCode(squatter.email);
    const owner = await signUp(squatter.email);
    assert.equal(owner.res.status, 201);
    assert.equal((await squatter.post('/auth/login/email-code', { code: old })).status, 401);
    assert.equal((await squatter.post('/auth/login/email-code', { code: lastCode(owner.email) })).status, 401);
    assert.equal((await owner.post('/auth/login/email-code', { code: lastCode(owner.email) })).status, 200);
    assert.equal((await owner.get('/categories')).data.categories.length > 0, true);
  });

  test('can be finished by logging in, and finished ones are never replaced', async () => {
    const c = await signUp();
    const d = client();
    assert.deepEqual((await login(d, c.email)).data, { needsEmailCode: true });
    assert.equal((await d.post('/auth/login/email-code', { code: lastCode(c.email) })).status, 200);
    assert.equal((await signUp(c.email)).res.status, 409);

    providerWorks = false; // got in without a code, so there may be data
    const quiet = console.error;
    console.error = () => {};
    const e = await signUp();
    console.error = quiet;
    providerWorks = true;
    assert.equal((await signUp(e.email)).res.status, 409);
  });
});

test('emails have a readable and an escaped HTML version', async () => {
  const c = await signUp();
  const [mail] = mails;
  assert.ok(mail.text.includes(lastCode(c.email)) && mail.html.includes(lastCode(c.email)));
  await require('../services/emailService').sendSecurityNotice(c.email, 'Test', '<img src=x>');
  assert.ok(!mails.at(-1).html.includes('<img'));
});

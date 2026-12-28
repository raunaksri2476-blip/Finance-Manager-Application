const { test, before, after, afterEach, describe } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { start, stop, client } = require('./helpers');

const password = 'correct-horse-1';
const createTransport = nodemailer.createTransport;
let sent = [];
let options;
let failure = null;

before(async () => {
  await start();
  // Builds the real message, but keeps it instead of sending it.
  nodemailer.createTransport = (given) => {
    options = given;
    const real = createTransport({ streamTransport: true, buffer: true });
    return {
      sendMail: async (mail) => {
        if (failure) throw failure;
        const { envelope, message } = await real.sendMail(mail);
        sent.push({ ...mail, envelope, raw: message.toString() });
      },
      close: () => {},
    };
  };
  process.env.GMAIL_USER = 'vynqro.test@gmail.com';
  process.env.GMAIL_APP_PASSWORD = 'abcd efgh ijkl mnop';
});
afterEach(() => {
  failure = null;
  sent = [];
});
after(async () => {
  nodemailer.createTransport = createTransport;
  delete process.env.GMAIL_USER;
  delete process.env.GMAIL_APP_PASSWORD;
  await stop();
});

const signUp = async (email) => {
  const c = client();
  return Object.assign(c, { res: await c.post('/auth/register', { name: 'Asha', email, password }) });
};

describe('codes through Gmail', () => {
  test('sign-up and login codes arrive and open the account', async () => {
    const email = 'gmail1@example.com';
    const c = await signUp(email);
    assert.deepEqual(c.res.data, { needsEmailCode: true });
    assert.deepEqual([options.host, options.port, options.secure, options.auth.pass], ['smtp.gmail.com', 465, true, 'abcdefghijklmnop']);
    assert.deepEqual(sent[0].envelope, { from: 'vynqro.test@gmail.com', to: [email] });
    assert.match(sent[0].raw, /From: VYNQRO <vynqro\.test@gmail\.com>/);
    assert.equal((await c.post('/auth/login/email-code', { code: sent[0].subject.slice(0, 6) })).status, 200);

    const d = client();
    assert.deepEqual((await d.post('/auth/login', { email, password })).data, { needsEmailCode: true });
    assert.equal((await d.post('/auth/login/email-code', { code: sent[1].subject.slice(0, 6) })).status, 200);
  });

  test('a wrong app password locks nobody out and logs no address', async (t) => {
    const lines = [];
    t.mock.method(console, 'error', (...l) => lines.push(l.join(' ')));
    failure = Object.assign(new Error('535 gmail2@example.com not accepted'), { code: 'EAUTH', responseCode: 535 });
    const c = await signUp('gmail2@example.com');
    assert.deepEqual([c.res.status, c.res.data.user.emailVerified], [201, false]);
    assert.match(lines.join('\n'), /EAUTH 535/);
    assert.ok(!lines.join('\n').includes('gmail2@'));
  });

  test('one address never becomes several', async () => {
    await require('../services/emailService').sendSecurityNotice('a@example.com, b@example.com', 'Test', 'Test').catch(() => {});
    assert.ok(sent.every((m) => m.envelope.to.length <= 1));
  });
});

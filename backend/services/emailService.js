const { isProduction } = require('../config/env');

/** Email is sent through Resend when RESEND_API_KEY and EMAIL_FROM are set. */
const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

const send = async (to, subject, text) => {
  if (!isEmailConfigured()) {
    if (!isProduction) console.log(`Email for local development, "${subject}":\n${text}`);
    return;
  }
  // The only address this server ever calls, and it never follows a redirect elsewhere.
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
};

const sendPasswordReset = (to, link) =>
  send(
    to,
    'Reset your VYNQRO password',
    `Someone asked to reset the password of your VYNQRO account.\n\nOpen this link within 30 minutes to choose a new one:\n${link}\n\nIf it wasn't you, ignore this email. Your password stays the same.`
  );

const sendVerification = (to, link) =>
  send(
    to,
    'Confirm your email for VYNQRO',
    `Open this link within 24 hours to confirm that this address belongs to you:\n${link}\n\nIf you did not create a VYNQRO account, ignore this email.`
  );

const sendSecurityNotice = (to, title, message) =>
  send(to, `VYNQRO: ${title}`, `${message}\n\nIf this wasn't you, reset your password from the login page at once.`);

module.exports = { isEmailConfigured, sendPasswordReset, sendVerification, sendSecurityNotice };

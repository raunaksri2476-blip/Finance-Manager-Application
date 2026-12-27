const { isProduction } = require('../config/env');

/** Email is sent through Resend when RESEND_API_KEY and EMAIL_FROM are set. */
const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

const sendPasswordReset = async (to, link) => {
  if (!isEmailConfigured()) {
    if (!isProduction) console.log(`Password reset link for local development: ${link}`);
    return;
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM,
      to: [to],
      subject: 'Reset your VYNQRO password',
      text: `Someone asked to reset the password of your VYNQRO account.\n\nOpen this link within 30 minutes to choose a new one:\n${link}\n\nIf it wasn't you, ignore this email. Your password stays the same.`,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
};

module.exports = { isEmailConfigured, sendPasswordReset };

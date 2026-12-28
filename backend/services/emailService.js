const nodemailer = require('nodemailer');
const { isProduction } = require('../config/env');

const TIMEOUT_MS = 8000;

/** Resend, for a site with its own domain: RESEND_API_KEY and EMAIL_FROM. */
const usesResend = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** A Gmail account, free and without a domain: GMAIL_USER and GMAIL_APP_PASSWORD. Google shows the password with spaces. */
const getGmail = () => {
  const user = (process.env.GMAIL_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '');
  return user && pass ? { user, pass } : null;
};

const isEmailConfigured = () => usesResend() || Boolean(getGmail());

const escape = (text) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The same words with the VYNQRO look. Paragraphs are separated by empty lines; a link becomes a button. */
const toHtml = (text, { code, button } = {}) => {
  const paragraphs = text.split('\n\n').map((part) => {
    const [, before, link] = /^([^]*?)\n?(https?:\/\/\S+)$/.exec(part) || [null, part, null];
    const words = before && `<p style="margin:0 0 20px;font-size:15px;line-height:24px;color:#3b3f4a">${escape(before).replace(/\n/g, '<br>')}</p>`;
    if (code && part === code) {
      return `<p style="margin:0 0 20px;padding:18px 0;border-radius:12px;background:#f3f3fa;text-align:center;font-size:32px;line-height:40px;font-weight:700;letter-spacing:8px;color:#14161c">${escape(code)}</p>`;
    }
    if (!link) return words;
    return `${words}<p style="margin:0 0 20px"><a href="${escape(link)}" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#5b5bd6;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none">${escape(button || 'Open VYNQRO')}</a></p>`;
  });
  return `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f3f3f6;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px"><tr><td style="padding:32px"><p style="margin:0 0 24px;font-size:17px;font-weight:700;letter-spacing:1px;color:#14161c">VYNQRO</p>${paragraphs.join('')}</td></tr></table><p style="margin:20px 0 0;font-size:12px;line-height:18px;color:#7a7f8c">Sent by VYNQRO because of activity on your account.</p></td></tr></table></body></html>`;
};

const sendWithResend = async ({ to, subject, text, html }) => {
  // This and Gmail are the only addresses this server ever calls. It never follows a redirect elsewhere.
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text, html }),
    redirect: 'error',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Email provider answered ${res.status}`);
};

const sendWithGmail = async ({ to, subject, text, html }) => {
  const auth = getGmail();
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth,
    connectionTimeout: TIMEOUT_MS,
    greetingTimeout: TIMEOUT_MS,
    socketTimeout: TIMEOUT_MS,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  try {
    // Addresses as objects are used as they are, so one can never turn into several.
    await transport.sendMail({ from: { name: 'VYNQRO', address: auth.user }, to: { name: '', address: to }, subject, text, html });
  } catch (err) {
    // Gmail's own words can contain the address. The code is enough: EAUTH means a wrong app password.
    throw new Error(`Gmail refused the email (${err.code || 'unknown'}${err.responseCode ? ` ${err.responseCode}` : ''})`);
  } finally {
    transport.close();
  }
};

const send = async (to, subject, text, look) => {
  if (!isEmailConfigured()) {
    if (!isProduction) console.log(`Email for local development, "${subject}":\n${text}`);
    return;
  }
  const message = { to, subject, text, html: toHtml(text, look) };
  await (usesResend() ? sendWithResend(message) : sendWithGmail(message));
};

const sendPasswordReset = (to, link) =>
  send(
    to,
    'Reset your VYNQRO password',
    `Someone asked to reset the password of your VYNQRO account.\n\nOpen this link within 30 minutes to choose a new one:\n${link}\n\nIf it wasn't you, ignore this email. Your password stays the same.`,
    { button: 'Choose a new password' }
  );

const sendVerification = (to, link) =>
  send(
    to,
    'Confirm your email for VYNQRO',
    `Open this link within 24 hours to confirm that this address belongs to you:\n${link}\n\nIf you did not create a VYNQRO account, ignore this email.`,
    { button: 'Confirm my email' }
  );

const sendLoginCode = (to, code) =>
  send(
    to,
    `${code} is your VYNQRO code`,
    `Type this code to continue to VYNQRO. It works for 10 minutes.\n\n${code}\n\nNever share it. VYNQRO will not ask you for it by phone or message.\n\nIf you did not try to log in or sign up, someone may know your password. Change it as soon as you can.`,
    { code }
  );

const sendSecurityNotice = (to, title, message) =>
  send(to, `VYNQRO: ${title}`, `${message}\n\nIf this wasn't you, reset your password from the login page at once.`);

module.exports = { isEmailConfigured, sendPasswordReset, sendVerification, sendLoginCode, sendSecurityNotice };

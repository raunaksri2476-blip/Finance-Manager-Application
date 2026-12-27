const { z } = require('zod');
const { ACCOUNT_TYPES } = require('../models/Account');
const { parseDay, daysBetween, toDay } = require('./dates');

const MAX_AMOUNT = 1e12;
const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'AUD', 'CAD', 'JPY'];
const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

const text = (label, max) =>
  z.string({ error: `${label} is required.` }).trim().min(1, `${label} is required.`).max(max, `${label} is too long.`);
const optionalText = (max) => z.string().trim().max(max, 'This is too long.').optional();
const objectId = (label) => z.string({ error: `Choose ${label}.` }).regex(/^[a-f\d]{24}$/i, `Choose ${label}.`);

const hasTwoDecimals = (n) => Math.abs(n * 100 - Math.round(n * 100)) < 1e-4 * Math.max(1, Math.abs(n) / 1e6);
const number = z.number({ error: 'Enter a valid amount.' }).refine(hasTwoDecimals, 'Use at most two decimal places.');
const amount = number.refine((n) => n >= 0.01, 'Enter an amount greater than zero.').refine((n) => n <= MAX_AMOUNT, 'That amount is too large.');
const signedAmount = number.refine((n) => Math.abs(n) <= MAX_AMOUNT, 'That amount is too large.');
const wholeTarget = amount.refine((n) => n >= 1, 'Enter at least 1.');

const day = z
  .string({ error: 'Choose a date.' })
  .refine((v) => parseDay(v), 'Enter a valid date.')
  .transform((v) => parseDay(v))
  .refine((d) => d.getUTCFullYear() >= 1970 && d.getUTCFullYear() <= 2200, 'Enter a valid date.');
// One day of slack covers users whose calendar is ahead of the server's.
const pastDay = day.refine((d) => daysBetween(parseDay(toDay(new Date())), d) <= 1, 'The date cannot be in the future.');

const email = z.string({ error: 'Email is required.' }).trim().toLowerCase().max(254).pipe(z.email('Enter a valid email address.'));
// bcrypt ignores everything after 72 bytes, so longer passwords are refused instead of cut.
const newPassword = z
  .string({ error: 'Password is required.' })
  .min(10, 'Use at least 10 characters.')
  .refine((p) => Buffer.byteLength(p) <= 72, 'Use at most 72 characters.')
  .refine((p) => /[a-z]/i.test(p) && /\d/.test(p), 'Use at least one letter and one number.');
const password = z.string({ error: 'Password is required.' }).min(1, 'Password is required.').max(200);

// Six digits from the authenticator app, or one of the recovery codes.
const code = z.string({ error: 'Enter the code.' }).trim().toLowerCase().max(40).transform((v) => v.replace(/[\s-]/g, ''))
  .pipe(z.string().regex(/^(\d{6}|[a-z2-7]{16})$/, 'Enter the 6 digits from your app, or a recovery code.'));
const emailCode = z.string({ error: 'Enter the code.' }).trim().max(20).transform((v) => v.replace(/[\s-]/g, ''))
  .pipe(z.string().regex(/^\d{6}$/, 'Enter the 6 digits from the email.'));
const linkToken = z.string({ error: 'This link is not valid.' }).regex(/^[a-f\d]{64}$/, 'This link is not valid.');

const account = z.object({
  name: text('Account name', 60),
  type: z.enum(ACCOUNT_TYPES, { error: 'Choose an account type.' }),
  balance: signedAmount,
  institution: optionalText(60),
  lastFour: z.string().trim().regex(/^(\d{4})?$/, 'Enter exactly four digits.').optional(),
  description: optionalText(200),
});

const transaction = z.object({
  title: text('Description', 120),
  amount,
  type: z.enum(['income', 'expense'], { error: 'Choose income or expense.' }),
  accountId: objectId('an account'),
  categoryId: objectId('a category'),
  date: pastDay,
  notes: optionalText(500),
});

const blankToUndefined = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());
const transactionQuery = z.object({
  search: blankToUndefined(z.string().trim().max(100)),
  type: blankToUndefined(z.enum(['income', 'expense'])),
  categoryId: blankToUndefined(objectId('a category')),
  accountId: blankToUndefined(objectId('an account')),
  from: blankToUndefined(day),
  to: blankToUndefined(day),
  sort: z.enum(['newest', 'oldest', 'highest', 'lowest']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

const memberQuery = z.object({
  search: blankToUndefined(z.string().trim().max(100)),
  sort: z.enum(['joined', 'login']).default('joined'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
});

const pageQuery = z.object({ page: z.coerce.number().int().min(1).max(100000).default(1) });

const demoRequest = z.object({
  name: text('Name', 80),
  email,
  company: optionalText(120),
  // One day of slack covers visitors whose calendar is behind the server's.
  preferredDate: blankToUndefined(day.refine((d) => {
    const ahead = daysBetween(parseDay(toDay(new Date())), d);
    return ahead >= -1 && ahead <= 366;
  }, 'Choose a date within the next year.')),
  message: optionalText(1000),
});

module.exports = {
  CURRENCIES,
  DATE_FORMATS,
  register: z.object({
    name: text('Name', 80),
    email,
    password: newPassword,
    phone: z.string().trim().regex(/^(\+?[\d\s-]{7,18})?$/, 'Enter a valid phone number.').optional(),
  }),
  login: z.object({ email, password }),
  forgotPassword: z.object({ email }),
  resetPassword: z.object({ token: linkToken, password: newPassword }),
  profile: z.object({
    name: text('Name', 80).optional(),
    phone: z.string().trim().regex(/^(\+?[\d\s-]{7,18})?$/, 'Enter a valid phone number.').optional(),
    currency: z.enum(CURRENCIES).optional(),
    dateFormat: z.enum(DATE_FORMATS).optional(),
  }),
  changePassword: z.object({ currentPassword: password, newPassword }),
  confirmPassword: z.object({ password }),
  changeEmail: z.object({ email, password }),
  verifyEmail: z.object({ token: linkToken }),
  code: z.object({ code }),
  emailCode: z.object({ code: emailCode }),
  disableMfa: z.object({ password, code }),
  account,
  // `previousBalance` is what the person saw, so a newer balance is never overwritten unseen.
  accountUpdate: account.partial().extend({ previousBalance: signedAmount.optional() }),
  category: z.object({
    name: text('Name', 40),
    type: z.enum(['income', 'expense'], { error: 'Choose income or expense.' }),
    icon: z.string().regex(/^[A-Za-z0-9]{1,40}$/).optional(),
    color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Choose a color.').optional(),
    isEssential: z.boolean().optional(),
  }),
  transaction,
  transactionUpdate: transaction.partial(),
  transactionQuery,
  memberQuery,
  pageQuery,
  demoRequest,
  budget: z.object({
    categoryId: objectId('a category'),
    limit: wholeTarget,
    period: z.enum(['monthly', 'yearly']).default('monthly'),
    alertThreshold: z.number().int().min(1).max(100).default(80),
  }),
  budgetUpdate: z.object({ limit: wholeTarget.optional(), alertThreshold: z.number().int().min(1).max(100).optional() }),
  goal: z.object({
    name: text('Goal name', 60),
    target: wholeTarget,
    saved: signedAmount.refine((n) => n >= 0, 'This cannot be negative.').default(0),
    deadline: day,
    description: optionalText(200),
  }),
  goalUpdate: z.object({
    name: text('Goal name', 60).optional(),
    target: wholeTarget.optional(),
    deadline: day.optional(),
    description: optionalText(200),
  }),
  contribution: z.object({ amount, date: pastDay.optional(), note: optionalText(120) }),
};

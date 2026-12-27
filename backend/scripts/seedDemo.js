/**
 * Fills a new, clearly named demo user with a year of sample activity, for local
 * demonstrations only. Everything goes through the running API, so the figures
 * obey the same rules as real ones. It refuses any address that is not local.
 *
 *   npm run dev            (in one terminal)
 *   npm run demo           (in another; prints the login)
 */
const crypto = require('crypto');

const base = new URL(process.env.API_URL || 'http://localhost:5000');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) {
  console.error('Sample data is only for a local server.');
  process.exit(1);
}

const password = process.env.DEMO_PASSWORD || `demo-${crypto.randomBytes(5).toString('hex')}1`;
const email = process.env.DEMO_EMAIL || `demo-${crypto.randomBytes(3).toString('hex')}@example.com`;

// The same sequence every time, so a demonstration looks the same twice.
let state = 20261227;
const random = () => {
  state = (state * 1103515245 + 12345) % 2147483648;
  return state / 2147483648;
};
const between = (low, high, step = 1) => Math.round((low + random() * (high - low)) / step) * step;

let cookie = '';
const call = async (method, path, body) => {
  const response = await fetch(new URL(`/api${path}`, base), {
    method,
    headers: { 'Content-Type': 'application/json', Origin: base.origin, ...(cookie && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  });
  const set = response.headers.get('set-cookie');
  if (set) cookie = set.split(';')[0];
  const data = await response.json();
  if (!response.ok) throw new Error(`${method} ${path}: ${data.message} ${JSON.stringify(data.fields || {})}`);
  return data;
};

const pad = (n) => String(n).padStart(2, '0');
const now = new Date();
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const day = (monthsAgo, d) => {
  const first = new Date(Date.UTC(now.getFullYear(), now.getMonth() - monthsAgo, 1));
  const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  return `${first.getUTCFullYear()}-${pad(first.getUTCMonth() + 1)}-${pad(Math.min(d, last))}`;
};

const run = async () => {
  await call('POST', '/auth/register', { name: 'Demo User', email, password });
  const { categories } = await call('GET', '/categories');
  const category = (name, type = 'expense') => {
    const found = categories.find((c) => c.type === type && c.name.toLowerCase().includes(name));
    if (!found) throw new Error(`No category matches "${name}"`);
    return found.id;
  };

  const account = async (body) => (await call('POST', '/accounts', body)).account.id;
  const bank = await account({ name: 'Everyday account', type: 'Bank Account', balance: 84000, institution: 'Sample Bank', lastFour: '4821' });
  const savings = await account({ name: 'Savings', type: 'Savings Account', balance: 265000, institution: 'Sample Bank', lastFour: '1190' });
  const card = await account({ name: 'Credit card', type: 'Credit Card', balance: 0, institution: 'Sample Card', lastFour: '7734' });
  const cash = await account({ name: 'Cash', type: 'Cash', balance: 62000 });

  const rows = [];
  const add = (monthsAgo, d, title, amount, categoryId, accountId, type = 'expense') => {
    const date = day(monthsAgo, d);
    if (date <= today) rows.push({ date, title, amount, categoryId, accountId, type, notes: '' });
  };
  const food = category('food');
  const shopping = category('shopping');
  for (let m = 11; m >= 0; m--) {
    add(m, 1, 'Salary', m > 5 ? 92000 : 98000, category('salary', 'income'), bank, 'income');
    if (m % 3 === 1) add(m, 12, 'Freelance project', between(9000, 24000, 500), category('freelance', 'income'), bank, 'income');
    add(m, 28, 'Savings interest', between(1100, 1500), category('invest', 'income'), savings, 'income');
    add(m, 2, 'Rent', 24000, category('rent'), bank);
    add(m, 5, 'Electricity bill', between(1400, 3200, 10), category('bill'), bank);
    add(m, 7, 'Broadband', 999, category('bill'), bank);
    add(m, 9, 'Fuel', between(1500, 2600, 50), category('transport'), bank);
    add(m, 21, 'Metro card top-up', 800, category('transport'), cash);
    for (const d of [3, 10, 17, 24]) add(m, d, 'Weekly groceries', between(1800, 3400, 10), food, bank);
    for (const d of [6, 13, 19, 26]) add(m, d, ['Dinner out', 'Coffee with friends', 'Lunch', 'Takeaway'][between(0, 3)], between(260, 1900, 10), food, m > 3 ? cash : bank);
    add(m, 15, ['Clothes', 'Books', 'Home supplies'][m % 3], between(1500, 6800, 50), shopping, m < 2 ? card : bank);
    add(m, 20, 'Streaming subscription', 649, category('entertain'), bank);
    if (m % 4 === 0) add(m, 22, 'Doctor visit', between(700, 2400, 50), category('health'), bank);
    if (m === 7 || m === 2) add(m, 18, 'Weekend trip', between(14000, 22000, 500), category('entertain'), bank);
  }
  rows.sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const row of rows) await call('POST', '/transactions', row);

  for (const [name, limit] of [['food', 15000], ['shopping', 6000], ['transport', 4500], ['bill', 5000], ['entertain', 1500]]) {
    await call('POST', '/budgets', { categoryId: category(name), limit, period: 'monthly', alertThreshold: 80 });
  }
  const goals = [
    { name: 'Emergency fund', target: 300000, saved: 150000, deadline: day(-8, 28), monthly: 12000 },
    { name: 'Goa holiday', target: 60000, saved: 18000, deadline: day(-3, 15), monthly: 5000 },
    { name: 'New laptop', target: 85000, saved: 70000, deadline: day(-1, 20), monthly: 5000 },
  ];
  for (const { monthly, ...goal } of goals) {
    const { goal: created } = await call('POST', '/goals', { ...goal, description: '' });
    for (const m of [3, 2, 1]) await call('POST', `/goals/${created.id}/contributions`, { amount: monthly, date: day(m, 4), note: 'Monthly saving' });
  }
  console.log(`Sample data is ready: ${rows.length} transactions.\n\n  Email     ${email}\n  Password  ${password}\n`);
};

run().catch((err) => {
  console.error(err.cause?.code === 'ECONNREFUSED' ? 'Start the API first with "npm run dev".' : err.message);
  process.exit(1);
});

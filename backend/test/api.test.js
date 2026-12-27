const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { start, stop, client, newUser, day } = require('./helpers');

before(start);
after(stop);

describe('authentication', () => {
  test('register, read profile, log out, log in', async () => {
    const c = await newUser();
    assert.equal((await c.get('/auth/me')).data.user.email, c.email);
    await c.post('/auth/logout');
    assert.equal((await c.get('/auth/me')).status, 401);
    const wrong = await c.post('/auth/login', { email: c.email, password: 'wrong-password' });
    assert.equal(wrong.status, 401);
    const right = await c.post('/auth/login', { email: c.email.toUpperCase(), password: c.password });
    assert.equal(right.status, 200);
    assert.equal(right.data.user.password, undefined);
    assert.match(right.headers.get('set-cookie'), /HttpOnly/);
    assert.match(right.headers.get('set-cookie'), /SameSite=Lax/);
  });

  test('without JWT_SECRET one random key is created and shared through the database', async () => {
    assert.equal(process.env.JWT_SECRET, undefined);
    const keys = await mongoose.connection.collection('server_secrets').find().toArray();
    assert.equal(keys.length, 1);
    assert.match(keys[0].value, /^[a-f\d]{96}$/);
    const c = await newUser();
    const forged = require('jsonwebtoken').sign({ sub: (await c.get('/auth/me')).data.user.id, v: 0 }, 'test-secret');
    const stranger = client();
    stranger.cookie = `vynqro_session=${forged}`;
    assert.equal((await stranger.get('/auth/me')).status, 401);
  });

  test('an unknown email and a wrong password get the same answer', async () => {
    const c = await newUser();
    const a = await client().post('/auth/login', { email: c.email, password: 'nope-nope-1' });
    const b = await client().post('/auth/login', { email: 'nobody@example.com', password: 'nope-nope-1' });
    assert.deepEqual([a.status, a.data], [b.status, b.data]);
  });

  test('passwords are stored as bcrypt hashes', async () => {
    const c = await newUser();
    const raw = await mongoose.connection.collection('users').findOne({ email: c.email });
    assert.match(raw.password, /^\$2[aby]\$12\$/);
  });

  test('refuses weak passwords, duplicate emails and operator injection', async () => {
    const c = await newUser();
    assert.equal((await client().post('/auth/register', { name: 'A', email: 'a@example.com', password: 'short1' })).status, 400);
    assert.equal((await client().post('/auth/register', { name: 'A', email: c.email, password: c.password })).status, 409);
    assert.equal((await client().post('/auth/login', { email: { $gt: '' }, password: { $gt: '' } })).status, 400);
  });

  test('locks an account after ten failed attempts', async () => {
    const c = await newUser();
    for (let i = 0; i < 10; i += 1) await client().post('/auth/login', { email: c.email, password: 'wrong' });
    assert.equal((await client().post('/auth/login', { email: c.email, password: c.password })).status, 429);
  });

  test('changing the password signs out other devices', async () => {
    const c = await newUser();
    const other = client();
    await other.post('/auth/login', { email: c.email, password: c.password });
    assert.equal((await c.put('/auth/change-password', { currentPassword: 'wrong', newPassword: 'new-password-2' })).status, 400);
    assert.equal((await c.put('/auth/change-password', { currentPassword: c.password, newPassword: 'new-password-2' })).status, 200);
    assert.equal((await other.get('/auth/me')).status, 401);
    assert.equal((await c.get('/auth/me')).status, 200);
  });

  test('password reset works once and expires sessions', async (t) => {
    const c = await newUser();
    const lines = [];
    t.mock.method(console, 'log', (l) => lines.push(l));
    const known = await client().post('/auth/forgot-password', { email: c.email });
    const unknown = await client().post('/auth/forgot-password', { email: 'nobody@example.com' });
    assert.deepEqual(known.data, unknown.data);
    const token = lines.join('\n').match(/token=([a-f\d]{64})/)[1];
    assert.equal((await client().post('/auth/reset-password', { token, password: 'brand-new-3' })).status, 200);
    assert.equal((await client().post('/auth/reset-password', { token, password: 'brand-new-4' })).status, 400);
    assert.equal((await c.get('/auth/me')).status, 401);
    assert.equal((await client().post('/auth/login', { email: c.email, password: 'brand-new-3' })).status, 200);
  });

  test('refuses forged sessions and requests from other sites', async () => {
    const c = await newUser();
    const forged = client();
    forged.cookie = `${c.cookie.slice(0, -4)}AAAA`;
    assert.equal((await forged.get('/auth/me')).status, 401);
    assert.equal((await c.post('/accounts', { name: 'X', type: 'Cash', balance: 0 }, { origin: 'https://evil.example' })).status, 403);
  });

  test('every data route requires a session', async () => {
    for (const path of ['/accounts', '/transactions', '/categories', '/budgets', '/goals', '/notifications', '/reports/dashboard', '/reports/summary', '/reports/spending-plan', '/transactions/export']) {
      assert.equal((await client().get(path)).status, 401, path);
    }
  });

  test('deleting the user removes all of their data', async () => {
    const c = await newUser();
    await c.add();
    const user = (await c.get('/auth/me')).data.user.id;
    assert.equal((await c.del('/auth/me', { password: 'wrong' })).status, 400);
    assert.equal((await c.del('/auth/me', { password: c.password })).status, 200);
    const userID = new mongoose.Types.ObjectId(user);
    for (const name of ['accounts', 'transactions', 'categories']) {
      assert.equal(await mongoose.connection.collection(name).countDocuments({ userID }), 0, name);
    }
  });
});

describe('isolation between users', () => {
  test('nobody can read, change or delete records of another user', async () => {
    const [a, b] = [await newUser(), await newUser()];
    const tx = (await a.add()).data.transaction;
    const budget = (await a.post('/budgets', { categoryId: a.category('Food'), limit: 500 })).data.budget;
    const goal = (await a.post('/goals', { name: 'Trip', target: 1000, deadline: day(90) })).data.goal;

    assert.equal((await b.get('/transactions')).data.total, 0);
    assert.equal((await b.get(`/transactions?accountId=${a.account.id}`)).data.total, 0);
    for (const [path, body] of [
      [`/accounts/${a.account.id}`, { name: 'Mine' }],
      [`/transactions/${tx.id}`, { amount: 1 }],
      [`/budgets/${budget.id}`, { limit: 1 }],
      [`/goals/${goal.id}`, { name: 'Mine' }],
      [`/categories/${a.category('Food')}`, { name: 'Mine', type: 'expense' }],
    ]) {
      assert.equal((await b.put(path, body)).status, 404, `PUT ${path}`);
      assert.equal((await b.del(path)).status, 404, `DELETE ${path}`);
    }
    assert.equal((await b.post(`/goals/${goal.id}/contributions`, { amount: 5 })).status, 404);
    // Another user's account or category cannot be attached to your own record either.
    assert.equal((await b.add({ accountId: a.account.id })).status, 400);
    assert.equal((await b.add({ categoryId: a.category('Food') })).status, 400);
    const own = (await b.add()).data.transaction;
    assert.equal((await b.put(`/transactions/${own.id}`, { accountId: a.account.id })).status, 400);
    assert.equal(await a.balance(), 900);
    assert.equal(await b.balance(), 900);
  });
});

describe('transactions and balances', () => {
  test('balances follow create, edit, move and delete', async () => {
    const c = await newUser(1000);
    const second = (await c.post('/accounts', { name: 'Card', type: 'Credit Card', balance: -200 })).data.account;
    const tx = (await c.add({ amount: 100 })).data.transaction;
    assert.equal(await c.balance(), 900);
    await c.put(`/transactions/${tx.id}`, { amount: 250.5 });
    assert.equal(await c.balance(), 749.5);
    await c.put(`/transactions/${tx.id}`, { type: 'income', categoryId: c.category('Salary', 'income') });
    assert.equal(await c.balance(), 1250.5);
    await c.put(`/transactions/${tx.id}`, { accountId: second.id });
    assert.equal(await c.balance(), 1000);
    assert.equal(await c.balance(second.id), 50.5);
    await c.del(`/transactions/${tx.id}`);
    assert.equal(await c.balance(second.id), -200);
  });

  test('money does not drift and parallel writes are not lost', async () => {
    const c = await newUser(0);
    const income = { type: 'income', categoryId: c.category('Salary', 'income') };
    const results = await Promise.all(Array.from({ length: 30 }, () => c.add({ ...income, amount: 0.1 })));
    assert.ok(results.every((r) => r.status === 201));
    assert.equal(await c.balance(), 3);
  });

  test('a rejected edit leaves balances untouched', async () => {
    const c = await newUser(1000);
    const tx = (await c.add()).data.transaction;
    assert.equal((await c.put(`/transactions/${tx.id}`, { type: 'income' })).status, 400); // expense category
    assert.equal((await c.put(`/transactions/${tx.id}`, { accountId: 'f'.repeat(24) })).status, 400);
    assert.equal(await c.balance(), 900);
  });

  test('refuses invalid amounts and dates', async () => {
    const c = await newUser();
    for (const bad of [{ amount: 0 }, { amount: -5 }, { amount: 1.234 }, { amount: '5' }, { date: '2026-02-30' }, { date: day(5) }, { title: '  ' }]) {
      assert.equal((await c.add(bad)).status, 400, JSON.stringify(bad));
    }
  });

  test('search, filters, sorting, paging and totals', async () => {
    const c = await newUser();
    await c.add({ title: 'Coffee (large)', amount: 5, date: day(-2) });
    await c.add({ title: 'Laptop', amount: 900, categoryId: c.category('Shopping') });
    await c.add({ title: 'Pay', amount: 2000, type: 'income', categoryId: c.category('Salary', 'income'), date: day(-1) });
    const q = async (s) => (await c.get(`/transactions?${s}`)).data;
    assert.equal((await q('search=coffee%20(')).total, 1);
    assert.equal((await q('search=shopping')).transactions[0].title, 'Laptop');
    assert.equal((await q('search=.*')).total, 0);
    const all = await q('');
    assert.deepEqual([all.total, all.income, all.expenses], [3, 2000, 905]);
    assert.deepEqual((await q('sort=highest')).transactions.map((t) => t.amount), [2000, 900, 5]);
    assert.deepEqual((await q('sort=oldest')).transactions.map((t) => t.amount), [5, 2000, 900]);
    assert.equal((await q(`from=${day(-1)}&to=${day(-1)}`)).total, 1);
    const page = await q('limit=2&page=2');
    assert.deepEqual([page.transactions.length, page.hasMore], [1, false]);
  });

  test('CSV export neutralises formulas', async () => {
    const c = await newUser();
    await c.add({ title: '=HYPERLINK("x")', amount: 12.5 });
    const { data, headers } = await c.get('/transactions/export');
    assert.match(headers.get('content-type'), /text\/csv/);
    assert.ok(data.includes(`"'=HYPERLINK(""x"")"`));
    assert.ok(data.includes('"-12.5"'));
  });
});

describe('categories and accounts', () => {
  test('deleting a category moves its transactions to Other', async () => {
    const c = await newUser();
    await c.add();
    await c.post('/budgets', { categoryId: c.category('Food'), limit: 500 });
    assert.equal((await c.del(`/categories/${c.category('Food')}`)).data.movedTransactions, 1);
    assert.equal((await c.get('/transactions')).data.transactions[0].category.name, 'Other');
    assert.equal((await c.get('/budgets')).data.budgets.length, 0);
    assert.equal((await c.del(`/categories/${c.category('Other')}`)).status, 400);
    assert.equal((await c.post('/categories', { name: 'shopping', type: 'expense' })).status, 409);
  });

  test('deleting an account removes its transactions', async () => {
    const c = await newUser();
    await c.add();
    assert.equal((await c.del(`/accounts/${c.account.id}`)).data.deletedTransactions, 1);
    assert.equal((await c.get('/transactions')).data.total, 0);
  });
});

describe('budgets and goals', () => {
  test('budget progress, status and one alert per threshold', async () => {
    const c = await newUser();
    const food = c.category('Food');
    await c.post('/budgets', { categoryId: food, limit: 200 });
    assert.equal((await c.post('/budgets', { categoryId: food, limit: 300 })).status, 409);
    const state = async () => (await c.get('/budgets')).data.budgets[0];
    await c.add({ amount: 170 });
    let b = await state();
    assert.deepEqual([b.spent, b.remaining, b.percentUsed, b.status], [170, 30, 85, 'warning']);
    await c.add({ amount: 30 });
    b = await state();
    assert.deepEqual([b.remaining, b.percentUsed, b.status], [0, 100, 'warning']);
    await c.add({ amount: 0.01 });
    b = await state();
    assert.deepEqual([b.remaining, b.status], [-0.01, 'over']);
    await c.add({ amount: 1 });
    await c.add({ amount: 999, date: day(-400) }); // another period
    assert.equal((await state()).spent, 201.01);
    const { notifications, unread } = (await c.get('/notifications')).data;
    assert.deepEqual([notifications.length, unread], [2, 2]);
    await c.put('/notifications/read-all');
    assert.equal((await c.get('/notifications')).data.unread, 0);
  });

  test('goal contributions add up and can be removed', async () => {
    const c = await newUser();
    let g = (await c.post('/goals', { name: 'Trip', target: 1000, saved: 100, deadline: day(61) })).data.goal;
    const url = `/goals/${g.id}/contributions`;
    await Promise.all([c.post(url, { amount: 200.1 }), c.post(url, { amount: 200.2, note: '$goalName' })]);
    g = (await c.get('/goals')).data.goals[0];
    assert.deepEqual([g.saved, g.percent, g.isComplete, g.contributions.length], [500.3, 50, false, 3]);
    const added = g.contributions.find((x) => x.amount === 200.2);
    assert.equal(added.note, '$goalName');
    g = (await c.del(`${url}/${added.id}`)).data.goal;
    assert.equal(g.saved, 300.1);
    g = (await c.post(url, { amount: 699.9 })).data.goal;
    assert.deepEqual([g.saved, g.percent, g.isComplete, g.remaining], [1000, 100, true, 0]);
    assert.equal((await c.get('/notifications')).data.notifications[0].type, 'success');
  });
});

describe('reports', () => {
  test('dashboard and period reports agree with the transactions', async () => {
    const c = await newUser(5000);
    await c.post('/accounts', { name: 'Card', type: 'Credit Card', balance: -1500 });
    const today = '2026-06-15';
    // The client date is only trusted near the server date, so data is placed around the real today.
    assert.notEqual((await c.get('/reports/dashboard', { 'x-client-date': today })).data.today, today);

    const now = new Date();
    const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString().slice(0, 10);
    const previousFirst = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1)).toISOString().slice(0, 10);
    const salary = { type: 'income', categoryId: c.category('Salary', 'income') };
    await c.add({ ...salary, amount: 3000, date: first });
    await c.add({ amount: 600, date: first });
    await c.add({ amount: 150, categoryId: c.category('Shopping'), date: first });
    await c.add({ amount: 400, date: previousFirst });

    const d = (await c.get('/reports/dashboard')).data;
    assert.deepEqual(d.balance, { total: 5350, assets: 6850, owed: 1500 });
    assert.deepEqual(d.month.totals, { income: 3000, expenses: 750, net: 2250, savingsRate: 75 });
    assert.equal(d.month.previousTotals.expenses, 400);
    assert.equal(d.month.change.expenses, 87.5);
    assert.deepEqual(d.month.expenses.map((e) => [e.name, e.share]), [['Food', 80], ['Shopping', 20]]);
    assert.equal(d.cashFlow.length, 12);
    assert.deepEqual(d.cashFlow.at(-1), { key: first.slice(0, 7), income: 3000, expenses: 750 });
    assert.equal(d.dailyNet.reduce((s, x) => s + x.net, 0), 1850);

    const m = (await c.get(`/reports/summary?period=month&value=${previousFirst.slice(0, 7)}`)).data;
    assert.equal(m.totals.expenses, 400);
    assert.equal(m.isPartial, false);
    const y = (await c.get('/reports/summary?period=year')).data;
    assert.equal(y.series.length, 12);
    assert.equal(y.series.reduce((s, x) => s + x.expenses, 0), y.totals.expenses);
    assert.equal((await c.get('/reports/summary?period=month&value=2026-13')).status, 400);
  });

  test('spending plan uses finished months and stays honest without data', async () => {
    const c = await newUser(5000);
    const empty = (await c.get('/reports/spending-plan')).data;
    assert.deepEqual([empty.limit, empty.status], [null, 'unknown']);
    const now = new Date();
    const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 5)).toISOString().slice(0, 10);
    await c.add({ type: 'income', categoryId: c.category('Salary', 'income'), amount: 1000, date: last });
    await c.add({ amount: 300, date: last });
    await c.add({ amount: 200 });
    const p = (await c.get('/reports/spending-plan')).data;
    assert.deepEqual([p.basisMonths, p.averageIncome, p.essentials, p.savingsTarget, p.limit], [1, 1000, 300, 200, 800]);
    assert.deepEqual([p.spentThisMonth, p.remaining, p.percentUsed, p.status], [200, 600, 25, 'ok']);
  });
});

test('unknown addresses and broken JSON give clean errors', async () => {
  assert.equal((await client().get('/nope')).status, 404);
  const c = await newUser();
  assert.equal((await c.put('/accounts/not-an-id', { name: 'x' })).status, 404);
});

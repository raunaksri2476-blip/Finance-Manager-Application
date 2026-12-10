import { Account, Transaction, Budget, Goal, NotificationItem, UserProfile } from '../types';

/**
 * FICTIONAL SAMPLE DATA FOR THE PUBLIC VYNQRO DEMO.
 *
 * - Every value below is invented for demonstration purposes only.
 * - It is generated in memory per visit, never written to localStorage,
 *   Supabase, or the backend, and never mixed with real user data.
 * - Dates are generated relative to "today" so the dashboard charts and
 *   current-month calculations always look populated.
 */

export const DEMO_USER_ID = 'demo-visitor';

export const DEMO_PROFILE: UserProfile = {
  id: DEMO_USER_ID,
  email: 'visitor@demo.vynqro.app',
  fullName: 'Demo Visitor',
  mobileNumber: '',
  hasCompletedOnboarding: true,
  currency: 'INR',
  dateFormat: 'DD/MM/YYYY',
  role: 'user',
  isAdmin: false
};

const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const shiftDate = (monthsBack: number, day: number, today: Date) => {
  const d = new Date(today.getFullYear(), today.getMonth() - monthsBack, 1);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
};

export const buildDemoAccounts = (): Account[] => [
  {
    id: 'demo-acc-savings',
    userId: DEMO_USER_ID,
    name: 'Demo Savings',
    type: 'savings',
    balance: 248500,
    accountNumber: '0001',
    bankName: 'Sample Bank (Fictional)',
    colorGradient: 'from-slate-700 via-slate-800 to-slate-900',
    isPrimary: true,
    isConnected: false,
    syncStatus: 'manual'
  },
  {
    id: 'demo-acc-salary',
    userId: DEMO_USER_ID,
    name: 'Demo Salary Account',
    type: 'checking',
    balance: 86400,
    accountNumber: '0002',
    bankName: 'Sample Bank (Fictional)',
    colorGradient: 'from-slate-700 via-slate-800 to-slate-900',
    isConnected: false,
    syncStatus: 'manual'
  },
  {
    id: 'demo-acc-invest',
    userId: DEMO_USER_ID,
    name: 'Demo Investment Portfolio',
    type: 'investment',
    balance: 312000,
    accountNumber: '0003',
    bankName: 'Sample Broker (Fictional)',
    colorGradient: 'from-slate-700 via-slate-800 to-slate-900',
    isConnected: false,
    syncStatus: 'manual'
  },
  {
    id: 'demo-acc-cash',
    userId: DEMO_USER_ID,
    name: 'Demo Cash Wallet',
    type: 'cash',
    balance: 6200,
    accountNumber: 'CASH',
    colorGradient: 'from-slate-700 via-slate-800 to-slate-900',
    isConnected: false,
    syncStatus: 'manual'
  },
  {
    id: 'demo-acc-credit',
    userId: DEMO_USER_ID,
    name: 'Demo Credit Card',
    type: 'credit',
    balance: 18450,
    accountNumber: '0004',
    bankName: 'Sample Bank (Fictional)',
    colorGradient: 'from-slate-700 via-slate-800 to-slate-900',
    isConnected: false,
    syncStatus: 'manual'
  }
];

interface TxTemplate {
  day: number;
  title: string;
  category: string;
  type: 'income' | 'expense';
  amount: number;
  accountId: string;
  time: string;
  notes?: string;
}

const ACCOUNT_NAMES: Record<string, string> = {
  'demo-acc-savings': 'Demo Savings',
  'demo-acc-salary': 'Demo Salary Account',
  'demo-acc-invest': 'Demo Investment Portfolio',
  'demo-acc-cash': 'Demo Cash Wallet',
  'demo-acc-credit': 'Demo Credit Card'
};

/** Deterministic monthly variation so the charts have a natural shape. */
const VARIATION = [1.0, 0.92, 1.08, 0.97, 1.12, 0.89];

const monthlyTemplates = (variation: number, monthIndex: number): TxTemplate[] => {
  const v = (amount: number) => Math.round((amount * variation) / 10) * 10;
  const list: TxTemplate[] = [
    { day: 1, title: 'Monthly Salary — Sample Employer', category: 'Salary', type: 'income', amount: 95000, accountId: 'demo-acc-salary', time: '09:00', notes: 'Fictional sample salary' },
    { day: 3, title: 'House Rent', category: 'Bills', type: 'expense', amount: 24000, accountId: 'demo-acc-salary', time: '10:15' },
    { day: 5, title: 'SIP — Sample Index Fund', category: 'Investment', type: 'expense', amount: 15000, accountId: 'demo-acc-salary', time: '11:00' },
    { day: 6, title: 'Electricity & Internet', category: 'Bills', type: 'expense', amount: v(3400), accountId: 'demo-acc-salary', time: '12:30' },
    { day: 8, title: 'Weekly Groceries', category: 'Food', type: 'expense', amount: v(3200), accountId: 'demo-acc-credit', time: '18:40' },
    { day: 10, title: 'Metro & Cab Rides', category: 'Transport', type: 'expense', amount: v(1650), accountId: 'demo-acc-cash', time: '08:20' },
    { day: 12, title: 'Streaming Subscription', category: 'Entertainment', type: 'expense', amount: 649, accountId: 'demo-acc-credit', time: '07:00' },
    { day: 14, title: 'Online Shopping Order', category: 'Shopping', type: 'expense', amount: v(4200), accountId: 'demo-acc-credit', time: '21:10' },
    { day: 16, title: 'Restaurant Dinner', category: 'Food', type: 'expense', amount: v(1850), accountId: 'demo-acc-credit', time: '20:45' },
    { day: 20, title: 'Weekly Groceries', category: 'Food', type: 'expense', amount: v(2900), accountId: 'demo-acc-credit', time: '17:55' },
    { day: 22, title: 'Pharmacy Purchase', category: 'Healthcare', type: 'expense', amount: v(980), accountId: 'demo-acc-cash', time: '13:05' },
    { day: 25, title: 'Online Course Fee', category: 'Education', type: 'expense', amount: v(1999), accountId: 'demo-acc-salary', time: '16:20' }
  ];

  if (monthIndex % 2 === 0) {
    list.push({ day: 15, title: 'Freelance Project Payout', category: 'Income', type: 'income', amount: v(18000), accountId: 'demo-acc-savings', time: '15:00', notes: 'Fictional side-project income' });
  }
  return list;
};

export const buildDemoTransactions = (): Transaction[] => {
  const today = new Date();
  const txs: Transaction[] = [];

  for (let monthsBack = 5; monthsBack >= 0; monthsBack--) {
    const templates = monthlyTemplates(VARIATION[monthsBack], monthsBack);
    templates.forEach((t, idx) => {
      const date = shiftDate(monthsBack, t.day, today);
      if (date > today) return; // never show future-dated sample activity
      txs.push({
        id: `demo-tx-${monthsBack}-${idx}`,
        userId: DEMO_USER_ID,
        accountId: t.accountId,
        accountName: ACCOUNT_NAMES[t.accountId],
        title: t.title,
        category: t.category,
        amount: t.amount,
        type: t.type,
        date: isoDate(date),
        time: t.time,
        notes: t.notes
      });
    });
  }

  return txs.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
};

export const buildDemoBudgets = (): Budget[] => [
  { id: 'demo-b-food', userId: DEMO_USER_ID, category: 'Food', limitAmount: 10000, spentAmount: 0, period: 'monthly' },
  { id: 'demo-b-shopping', userId: DEMO_USER_ID, category: 'Shopping', limitAmount: 5000, spentAmount: 0, period: 'monthly' },
  { id: 'demo-b-bills', userId: DEMO_USER_ID, category: 'Bills', limitAmount: 30000, spentAmount: 0, period: 'monthly' },
  { id: 'demo-b-transport', userId: DEMO_USER_ID, category: 'Transport', limitAmount: 2500, spentAmount: 0, period: 'monthly' },
  { id: 'demo-b-entertainment', userId: DEMO_USER_ID, category: 'Entertainment', limitAmount: 1500, spentAmount: 0, period: 'monthly' }
];

export const buildDemoGoals = (): Goal[] => {
  const today = new Date();
  const future = (months: number) => isoDate(new Date(today.getFullYear(), today.getMonth() + months, 28));
  return [
    { id: 'demo-g-emergency', userId: DEMO_USER_ID, title: 'Emergency Fund', targetAmount: 300000, currentAmount: 185000, targetDate: future(10), category: 'Savings' },
    { id: 'demo-g-travel', userId: DEMO_USER_ID, title: 'International Trip', targetAmount: 250000, currentAmount: 92000, targetDate: future(14), category: 'Travel' },
    { id: 'demo-g-laptop', userId: DEMO_USER_ID, title: 'New Laptop', targetAmount: 120000, currentAmount: 78000, targetDate: future(5), category: 'Gadgets' }
  ];
};

export const buildDemoNotifications = (): NotificationItem[] => [
  {
    id: 'demo-n-welcome',
    userId: DEMO_USER_ID,
    title: 'Welcome to the VYNQRO demo',
    message: 'Everything here is fictional sample data. Changes you make are temporary and are never saved.',
    type: 'info',
    priority: 'normal',
    read: false,
    timestamp: 'Just now'
  },
  {
    id: 'demo-n-budget',
    userId: DEMO_USER_ID,
    title: 'Food budget check-in',
    message: 'Sample alert: your demo Food budget is approaching its monthly limit.',
    type: 'warning',
    priority: 'important',
    read: false,
    timestamp: 'Today'
  },
  {
    id: 'demo-n-salary',
    userId: DEMO_USER_ID,
    title: 'Salary credited',
    message: 'Sample event: monthly salary received in Demo Salary Account.',
    type: 'success',
    priority: 'normal',
    read: true,
    timestamp: 'This month'
  }
];

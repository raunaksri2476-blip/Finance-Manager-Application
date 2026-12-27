export type FlowType = 'income' | 'expense';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  currency: string;
  dateFormat: string;
  emailVerified: boolean;
  /** False while the site has no email service, or when the address is confirmed. */
  canVerifyEmail: boolean;
  /** Logging in asks for a code sent by email. */
  emailCodes: boolean;
  mfaEnabled: boolean;
  /** Shows the admin page. The server checks this again for every request. */
  isAdmin: boolean;
  createdAt: string;
}

/** A person with an account, as the admin page sees them. */
export interface Member {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  /** Null when they have not logged in since logins are recorded. */
  lastLoginAt: string | null;
}

export interface MemberPage {
  members: Member[];
  matching: number;
  total: number;
  joinedThisWeek: number;
  loggedInThisWeek: number;
  page: number;
  hasMore: boolean;
}

/** Sent by a visitor with the Book a Demo form. */
export interface DemoRequest {
  id: string;
  name: string;
  email: string;
  company: string;
  preferredDate: string | null;
  message: string;
  sentAt: string;
}

export interface DemoRequestPage {
  requests: DemoRequest[];
  total: number;
  page: number;
  hasMore: boolean;
}

export const ACCOUNT_TYPES = [
  'Bank Account',
  'Savings Account',
  'Cash',
  'Credit Card',
  'Wallet',
  'Investment',
  'Other'
] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  /** Signed: money owed on a credit card is negative. */
  balance: number;
  institution: string;
  lastFour: string;
  description: string;
  transactionCount: number;
}

export interface Category {
  id: string;
  name: string;
  type: FlowType;
  icon: string;
  color: string;
  isEssential: boolean;
  isFallback: boolean;
}

export interface Transaction {
  id: string;
  title: string;
  notes: string;
  amount: number;
  type: FlowType;
  /** Calendar date, YYYY-MM-DD. */
  date: string;
  account: { id: string; name: string };
  category: Category | null;
}

export interface TransactionPage {
  transactions: Transaction[];
  page: number;
  total: number;
  hasMore: boolean;
  income: number;
  expenses: number;
}

export type Health = 'ok' | 'warning' | 'over';

export interface Budget {
  id: string;
  category: Category;
  period: 'monthly' | 'yearly';
  limit: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  alertThreshold: number;
  status: Health;
  periodStart: string;
  periodEnd: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  remaining: number;
  percent: number;
  deadline: string;
  description: string;
  isComplete: boolean;
  daysLeft: number;
  monthlyNeeded: number;
  contributions: { id: string; amount: number; date: string; note: string }[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface Totals {
  income: number;
  expenses: number;
  net: number;
  savingsRate: number;
}

export interface CategoryAmount {
  id: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  previous: number;
  change: number | null;
  share: number;
  count: number;
}

export interface FlowPoint {
  /** YYYY-MM or YYYY-MM-DD. */
  key: string;
  income: number;
  expenses: number;
}

export interface Insight {
  tone: 'positive' | 'neutral' | 'warning';
  title: string;
  detail: string;
  link: string;
}

export interface Dashboard {
  today: string;
  balance: { total: number; assets: number; owed: number };
  accounts: Account[];
  month: {
    key: string;
    totals: Totals;
    previousTotals: Totals;
    change: { income: number | null; expenses: number | null };
    expenses: CategoryAmount[];
  };
  cashFlow: FlowPoint[];
  dailyNet: { date: string; net: number }[];
  recent: Transaction[];
  budgets: Budget[];
  goals: Omit<Goal, 'contributions'>[];
  insights: Insight[];
}

export interface PeriodReport {
  period: 'month' | 'year';
  start: string;
  end: string;
  firstTransaction: string | null;
  isPartial: boolean;
  totals: Totals;
  previousTotals: Totals;
  change: { income: number | null; expenses: number | null };
  income: CategoryAmount[];
  expenses: CategoryAmount[];
  count: number;
  averageDailySpend: number;
  series: FlowPoint[];
  largestExpenses: Transaction[];
  insights: Insight[];
}

export interface SpendingPlan {
  months: number;
  basisMonths: number;
  averageIncome: number;
  averageExpenses: number;
  essentials: number;
  savingsTarget: number;
  limit: number | null;
  spentThisMonth: number;
  remaining: number | null;
  percentUsed: number | null;
  status: Health | 'unknown';
  daysLeft: number;
  dailyAllowance: number | null;
  savingsRate: number;
  budgeted: number;
  series: FlowPoint[];
}

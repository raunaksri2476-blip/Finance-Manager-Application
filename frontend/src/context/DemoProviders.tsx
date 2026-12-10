import React, { ReactNode, useCallback, useMemo, useState } from 'react';
import { AuthContext, AuthContextType } from './AuthContext';
import { FinanceContext, FinanceContextType } from './FinanceContext';
import { Account, Budget, FinancialSummary, Goal, NotificationItem, Transaction, UserProfile } from '../types';
import {
  DEMO_PROFILE,
  DEMO_USER_ID,
  buildDemoAccounts,
  buildDemoBudgets,
  buildDemoGoals,
  buildDemoNotifications,
  buildDemoTransactions
} from '../demo/demoData';

/**
 * Isolated providers for the public demo environment.
 *
 * They override the real AuthContext / FinanceContext for everything rendered
 * under `/demo/*`, so the existing dashboard pages work unchanged while:
 *   - no Supabase / backend request is ever made,
 *   - nothing is read from or written to the visitor's storage,
 *   - no real session, profile, or private financial record is exposed.
 * All edits live only in React state for the current visit and reset on reload.
 */

export const DEMO_NOTICE_EVENT = 'vynqro_demo_notice';

export const emitDemoNotice = (message: string) => {
  window.dispatchEvent(new CustomEvent<string>(DEMO_NOTICE_EVENT, { detail: message }));
};

const SANDBOX_NOTICE = 'Demo mode: this change is temporary and is never saved.';

let demoIdCounter = 0;
const demoId = (prefix: string) => `demo-${prefix}-${Date.now().toString(36)}-${++demoIdCounter}`;

/* ------------------------------------------------------------------ */
/* Demo Auth Provider                                                  */
/* ------------------------------------------------------------------ */

export const DemoAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(DEMO_PROFILE);

  const blocked = useCallback(async () => {
    emitDemoNotice('Sign-in is disabled inside the demo. Create your account to get started.');
    return { error: 'Not available in demo mode.' };
  }, []);

  const value: AuthContextType = useMemo(
    () => ({
      user: { id: DEMO_USER_ID, email: DEMO_PROFILE.email, isDemo: true },
      session: null,
      profile,
      loading: false,
      isGuest: true,
      login: blocked,
      loginWithGoogle: blocked,
      register: blocked,
      forgotPassword: blocked,
      loginAsGuest: () => undefined,
      // Leaving the demo never touches the visitor's real session.
      logout: async () => undefined,
      updateProfile: async (updated: Partial<UserProfile>) => {
        // Only cosmetic profile fields can change, and only for this visit.
        setProfile((prev) => ({ ...prev, ...updated, id: DEMO_USER_ID, role: 'user', isAdmin: false }));
        emitDemoNotice(SANDBOX_NOTICE);
      }
    }),
    [profile, blocked]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/* ------------------------------------------------------------------ */
/* Demo Finance Provider                                               */
/* ------------------------------------------------------------------ */

const balanceDelta = (tx: Pick<Transaction, 'type' | 'amount'>) =>
  tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount);

export const DemoFinanceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [accounts, setAccounts] = useState<Account[]>(buildDemoAccounts);
  const [transactions, setTransactions] = useState<Transaction[]>(buildDemoTransactions);
  const [budgets, setBudgets] = useState<Budget[]>(buildDemoBudgets);
  const [goals, setGoals] = useState<Goal[]>(buildDemoGoals);
  const [notifications, setNotifications] = useState<NotificationItem[]>(buildDemoNotifications);

  const summary: FinancialSummary = useMemo(() => {
    const totalBalance = accounts.reduce((sum, a) => sum + (a.type === 'credit' ? 0 : Number(a.balance)), 0);
    const now = new Date();
    const inCurrentMonth = (d: string) => {
      const dt = new Date(d);
      return !isNaN(dt.getTime()) && dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth();
    };
    const monthIncome = transactions.filter((t) => t.type === 'income' && inCurrentMonth(t.date)).reduce((s, t) => s + Number(t.amount), 0);
    const monthExpenses = transactions.filter((t) => t.type === 'expense' && inCurrentMonth(t.date)).reduce((s, t) => s + Number(t.amount), 0);
    const totalIncome = monthIncome > 0 ? monthIncome : transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const totalExpenses = monthExpenses > 0 ? monthExpenses : transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const totalSavings = totalIncome - totalExpenses;
    return {
      totalBalance,
      totalIncome,
      totalExpenses,
      totalSavings,
      savingsRate: totalIncome > 0 ? Number(((totalSavings / totalIncome) * 100).toFixed(1)) : 0,
      incomeChangePercentage: 8.2,
      expenseChangePercentage: -4.1
    };
  }, [accounts, transactions]);

  // Budget usage for the demo is measured against the current month's sample spending.
  const processedBudgets = useMemo(() => {
    const now = new Date();
    return budgets.map((b) => {
      const spent = transactions
        .filter((t) => {
          if (t.type !== 'expense' || t.category.toLowerCase() !== b.category.toLowerCase()) return false;
          const d = new Date(t.date);
          return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
        })
        .reduce((s, t) => s + Number(t.amount), 0);
      return { ...b, spentAmount: spent };
    });
  }, [budgets, transactions]);

  const applyBalance = (accountId: string | undefined, delta: number) => {
    if (!accountId || !delta) return;
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, balance: Math.max(0, a.balance + delta) } : a)));
  };

  const value: FinanceContextType = {
    accounts,
    transactions,
    budgets: processedBudgets,
    goals,
    notifications,
    goalSuggestions: [],
    summary,
    loading: false,

    addTransaction: async (txData) => {
      const acc = accounts.find((a) => a.id === txData.accountId);
      const newTx: Transaction = { ...txData, id: demoId('tx'), userId: DEMO_USER_ID, accountName: txData.accountName || acc?.name };
      setTransactions((prev) => [newTx, ...prev]);
      applyBalance(txData.accountId, balanceDelta(txData));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    updateTransaction: async (id, updated) => {
      const oldTx = transactions.find((t) => t.id === id);
      if (!oldTx) return;
      const newTx = { ...oldTx, ...updated };
      setTransactions((prev) => prev.map((t) => (t.id === id ? newTx : t)));
      applyBalance(oldTx.accountId, -balanceDelta(oldTx));
      applyBalance(newTx.accountId, balanceDelta(newTx));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    deleteTransaction: async (id) => {
      const oldTx = transactions.find((t) => t.id === id);
      if (!oldTx) return;
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      applyBalance(oldTx.accountId, -balanceDelta(oldTx));
      emitDemoNotice(SANDBOX_NOTICE);
    },

    addAccount: async (acc) => {
      // Manual sample accounts only — real bank/account connections are never attempted in the demo.
      const newAcc: Account = { ...acc, id: demoId('acc'), userId: DEMO_USER_ID, isConnected: false, syncStatus: 'manual' };
      setAccounts((prev) => [...prev, newAcc]);
      emitDemoNotice(SANDBOX_NOTICE);
      return newAcc;
    },
    updateAccount: async (id, updated) => {
      setAccounts((prev) => prev.map((a) => (a.id === id ? { ...a, ...updated, isConnected: false } : a)));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    deleteAccount: async (id) => {
      setAccounts((prev) => prev.filter((a) => a.id !== id));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    syncAccountTransactions: async () => {
      emitDemoNotice('Account connections are disabled in demo mode. Create your account to add your own accounts.');
      return 0;
    },

    addBudget: async (b) => {
      setBudgets((prev) => [...prev, { ...b, id: demoId('b'), userId: DEMO_USER_ID, spentAmount: 0 }]);
      emitDemoNotice(SANDBOX_NOTICE);
    },
    updateBudget: async (id, b) => {
      setBudgets((prev) => prev.map((item) => (item.id === id ? { ...item, ...b } : item)));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    deleteBudget: async (id) => {
      setBudgets((prev) => prev.filter((b) => b.id !== id));
      emitDemoNotice(SANDBOX_NOTICE);
    },

    addGoal: async (g) => {
      const newGoal: Goal = { ...g, id: demoId('g'), userId: DEMO_USER_ID, currentAmount: 0 };
      setGoals((prev) => [newGoal, ...prev]);
      emitDemoNotice(SANDBOX_NOTICE);
      return newGoal;
    },
    updateGoal: async (id, g) => {
      setGoals((prev) => prev.map((item) => (item.id === id ? { ...item, ...g } : item)));
      emitDemoNotice(SANDBOX_NOTICE);
    },
    addMoneyToGoal: async (id, amount) => {
      const target = goals.find((g) => g.id === id);
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g)));
      if (target) {
        setNotifications((prev) => [
          {
            id: demoId('n'),
            userId: DEMO_USER_ID,
            title: 'Goal Contribution (Demo)',
            message: `Added ₹${amount.toLocaleString('en-IN')} to ${target.title}. Sample data only — not saved.`,
            type: 'success',
            read: false,
            timestamp: 'Just now'
          },
          ...prev
        ]);
      }
      emitDemoNotice(SANDBOX_NOTICE);
    },
    deleteGoal: async (id) => {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      emitDemoNotice(SANDBOX_NOTICE);
    },

    // Admin-only capabilities are unavailable in the demo.
    sendGoalSuggestion: async () => emitDemoNotice('Admin tools are not available in demo mode.'),
    acceptGoalSuggestion: async () => null,
    declineGoalSuggestion: async () => undefined,
    sendAdminNotification: async () => emitDemoNotice('Admin tools are not available in demo mode.'),

    markNotificationAsRead: (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
    clearAllNotifications: () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
    refreshData: async () => undefined
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

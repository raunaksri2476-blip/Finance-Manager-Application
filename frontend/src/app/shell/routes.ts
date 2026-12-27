import React from 'react';
import { ArrowLeftRight, ChartNoAxesColumn, LayoutDashboard, ChartPie, Settings, Target, Wallet } from 'lucide-react';

type Loader = () => Promise<{ default: React.ComponentType }>;

export interface NavItem {
  path: string;
  label: string;
  icon: React.ElementType;
  load: Loader;
}

/** The screens behind sign-in. Each one is its own download, fetched ahead of the first visit. */
export const NAV: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, load: () => import('../pages/DashboardPage') },
  { path: '/transactions', label: 'Transactions', icon: ArrowLeftRight, load: () => import('../pages/TransactionsPage') },
  { path: '/accounts', label: 'Accounts', icon: Wallet, load: () => import('../pages/AccountsPage') },
  { path: '/budgets', label: 'Budgets', icon: ChartPie, load: () => import('../pages/BudgetsPage') },
  { path: '/goals', label: 'Goals', icon: Target, load: () => import('../pages/GoalsPage') },
  { path: '/reports', label: 'Reports', icon: ChartNoAxesColumn, load: () => import('../pages/ReportsPage') },
  { path: '/settings', label: 'Settings', icon: Settings, load: () => import('../pages/SettingsPage') }
];

/** Fetches the code of every screen once the browser has nothing better to do. */
export const prefetchScreens = () => {
  const run = () => NAV.forEach((n) => void n.load().catch(() => undefined));
  if (!('requestIdleCallback' in window)) {
    const timer = setTimeout(run, 800);
    return () => clearTimeout(timer);
  }
  const id = window.requestIdleCallback(run, { timeout: 2500 });
  return () => window.cancelIdleCallback(id);
};

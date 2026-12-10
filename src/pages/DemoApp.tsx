import React, { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { DemoModeProvider } from '../context/DemoModeContext';
import { DemoAuthProvider, DemoFinanceProvider } from '../context/DemoProviders';
import { DemoBanner } from '../components/Demo/DemoBanner';
import { DashboardPage } from './DashboardPage';
import { AccountsPage } from './AccountsPage';
import { TransactionsPage } from './TransactionsPage';
import { BudgetsPage } from './BudgetsPage';
import { GoalsPage } from './GoalsPage';
import { ReportsPage } from './ReportsPage';
import { SettingsPage } from './SettingsPage';

/**
 * Public, isolated demo environment mounted at `/demo/*`.
 *
 * Reuses the real VYNQRO dashboard pages and design system, but swaps the
 * auth and finance providers for in-memory demo providers populated with
 * clearly-labelled fictional sample data. No production data is read or written.
 */
export const DemoApp: React.FC = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'VYNQRO Live Demo – Personal Wealth Management';
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <DemoModeProvider>
      <DemoAuthProvider>
        <DemoFinanceProvider>
          <Routes>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="accounts" element={<AccountsPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="budgets" element={<BudgetsPage />} />
            <Route path="goals" element={<GoalsPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
          <DemoBanner />
        </DemoFinanceProvider>
      </DemoAuthProvider>
    </DemoModeProvider>
  );
};

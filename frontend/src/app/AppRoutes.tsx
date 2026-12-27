import React, { lazy, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Navigate, Route, Routes } from 'react-router-dom';
import './app.css';
import { AuthLayout } from './auth/AuthLayout';
import { ForgotPasswordPage, LoginPage, RegisterPage, ResetPasswordPage, VerifyEmailPage } from './auth/AuthPages';
import { setSignedOutHandler } from './lib/api';
import { closeAll } from './lib/overlays';
import { ME_KEY, enterSession, queryClient, useUser } from './lib/queries';
import { AppShell } from './shell/AppShell';
import { ErrorBoundary, NotFound } from './shell/StatusScreens';
import { ADMIN, NAV } from './shell/routes';
import { Toaster } from './ui/toast';

const SCREENS = NAV.map(({ path, load }) => ({ path, Screen: lazy(load) }));
const AdminScreen = lazy(ADMIN.load);
const AdminOnly: React.FC = () => (useUser().isAdmin ? <AdminScreen /> : <Navigate to="/dashboard" replace />);

/** Everything except the public pages. Visitors of the landing page never download it. */
const AppRoutes: React.FC = () => {
  useEffect(() => {
    setSignedOutHandler(() => {
      if (!queryClient.getQueryData(ME_KEY)) return;
      closeAll();
      enterSession(null);
    });
  }, []);
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<RegisterPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
          </Route>
          <Route element={<AppShell />}>
            {SCREENS.map(({ path, Screen }) => <Route key={path} path={path} element={<Screen />} />)}
            <Route path={ADMIN.path} element={<AdminOnly />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Toaster />
      </QueryClientProvider>
    </ErrorBoundary>
  );
};
export default AppRoutes;

import React from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { VynqroLogoMark } from '../../components/Brand/Logo';
import { useMe } from '../lib/queries';
import { ServiceProblem, SplashScreen } from '../shell/StatusScreens';

/** Where to go after signing in: the page that was asked for, or the dashboard. */
const useDestination = () => {
  const from = (useLocation().state as { from?: string } | null)?.from;
  return from?.startsWith('/') ? from : '/dashboard';
};

export const AuthLayout: React.FC = () => {
  const me = useMe();
  const destination = useDestination();
  const { pathname } = useLocation();
  // A confirmation link works for a signed-in person as well.
  if (me.data && pathname !== '/verify-email') return <Navigate to={destination} replace />;
  if (me.isPending) return <SplashScreen />;
  if (me.isError) return <ServiceProblem error={me.error} onRetry={() => void me.refetch()} />;
  return (
    <div className="app-root relative flex min-h-[100dvh] flex-col">
      <div className="app-ambient" />
      <header className="relative px-5 pt-6 sm:px-8">
        <Link to="/" aria-label="VYNQRO home" className="inline-flex items-center gap-2.5 rounded-lg">
          <VynqroLogoMark className="h-[27px] w-[27px]" />
          <span className="vq-display text-[16px] font-semibold tracking-[0.02em]">VYNQRO</span>
        </Link>
      </header>
      <main className="relative flex flex-1 items-center justify-center px-5 py-10">
        <div key={pathname} className="app-rise w-full max-w-[400px]"><Outlet /></div>
      </main>
      <footer className="relative flex justify-center gap-6 pb-7 text-[12.5px] text-low">
        <Link to="/privacy" className="hover:text-hi">Privacy</Link>
        <Link to="/terms" className="hover:text-hi">Terms</Link>
      </footer>
    </div>
  );
};

export const AuthHeading: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8">
    <h1 className="vq-display text-[30px] leading-tight sm:text-[34px]">{title}</h1>
    <p className="mt-2 text-[14.5px] leading-relaxed text-mid">{children}</p>
  </div>
);

export const AuthLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} state={useLocation().state} className="rounded font-medium text-iris-soft transition-colors hover:text-hi">{children}</Link>
);

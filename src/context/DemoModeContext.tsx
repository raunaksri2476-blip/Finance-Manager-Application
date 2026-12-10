import React, { createContext, useCallback, useContext, ReactNode } from 'react';
import { useLocation, useNavigate, NavigateOptions } from 'react-router-dom';

/**
 * Demo Mode routing context.
 *
 * When the real dashboard pages are rendered inside the public `/demo/*`
 * environment, every in-app link must stay inside the demo (e.g. `/accounts`
 * becomes `/demo/accounts`) so visitors never fall through to protected routes.
 * Outside the demo these helpers are transparent no-ops.
 */

export const DEMO_BASE_PATH = '/demo';

const APP_ROUTES = [
  '/dashboard',
  '/accounts',
  '/transactions',
  '/budgets',
  '/goals',
  '/reports',
  '/settings'
];

const DemoModeContext = createContext<boolean>(false);

export const DemoModeProvider: React.FC<{ children: ReactNode }> = ({ children }) => (
  <DemoModeContext.Provider value={true}>{children}</DemoModeContext.Provider>
);

export const useIsDemo = (): boolean => useContext(DemoModeContext);

const isAppRoute = (path: string) => {
  const base = path.split('?')[0].split('#')[0];
  return APP_ROUTES.some((r) => base === r || base.startsWith(`${r}/`));
};

/** Returns a function that maps an application path into the demo namespace when in demo mode. */
export const useAppPath = () => {
  const isDemo = useIsDemo();
  return useCallback(
    (path: string) => (isDemo && isAppRoute(path) ? `${DEMO_BASE_PATH}${path}` : path),
    [isDemo]
  );
};

/** Current pathname with the demo prefix removed, so active-state checks behave identically. */
export const useAppPathname = (): string => {
  const isDemo = useIsDemo();
  const { pathname } = useLocation();
  if (isDemo && pathname.startsWith(DEMO_BASE_PATH)) {
    return pathname.slice(DEMO_BASE_PATH.length) || '/dashboard';
  }
  return pathname;
};

/** Drop-in replacement for useNavigate that keeps in-app navigation inside the demo. */
export const useAppNavigate = () => {
  const navigate = useNavigate();
  const toApp = useAppPath();
  return useCallback(
    (to: string | number, options?: NavigateOptions) => {
      if (typeof to === 'number') {
        navigate(to);
        return;
      }
      navigate(toApp(to), options);
    },
    [navigate, toApp]
  );
};

import React, { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { useMe } from '../lib/queries';
import { MobileNav } from './MobileNav';
import { Overlays } from './Overlays';
import { SearchPalette } from './SearchPalette';
import { Sidebar } from './Sidebar';
import { ServiceProblem, SplashScreen } from './StatusScreens';
import { Topbar } from './Topbar';
import { prefetchScreens } from './routes';

const COLLAPSED = 'vynqro_sidebar_collapsed';

/** New screens start at the top; going back returns to where the person was. */
const useScrollMemory = () => {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const path = useRef(pathname);

  useLayoutEffect(() => {
    const saved = positions.current;
    if (type === 'POP') window.scrollTo({ top: saved.get(key) || 0, behavior: 'instant' });
    else if (path.current !== pathname) window.scrollTo({ top: 0, behavior: 'instant' });
    path.current = pathname;
    const remember = () => saved.set(key, window.scrollY);
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [key, pathname, type]);
};

const Shell: React.FC = () => {
  const [collapsed, setCollapsed] = useState(() => {
    // Until the person chooses, tablets start with the narrow menu.
    const saved = localStorage.getItem(COLLAPSED);
    return saved ? saved === '1' : window.innerWidth < 1100;
  });
  const content = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  useScrollMemory();
  useEffect(prefetchScreens, []);

  // The content takes its new width once and then slides into place, so the
  // page is laid out a single time instead of on every frame.
  const toggle = useCallback(() => setCollapsed((v) => !v), []);
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    localStorage.setItem(COLLAPSED, collapsed ? '1' : '0');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    content.current?.animate(
      [{ transform: `translateX(${collapsed ? 168 : -168}px)` }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
  }, [collapsed]);

  return (
    <div className="app-root">
      <div className="app-ambient" />
      <a href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-2 focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div ref={content} className={`relative ${collapsed ? 'md:pl-[72px]' : 'md:pl-[240px]'}`}>
        <Topbar />
        <main id="main" tabIndex={-1} className="app-main relative z-10 mx-auto max-w-[1320px] px-4 pb-28 pt-6 !outline-none md:px-8 md:pb-14 md:pt-9">
          <Suspense fallback={null}>
            <div key={pathname}>
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>
      <MobileNav />
      <SearchPalette />
      <Overlays />
    </div>
  );
};

export const AppShell: React.FC = () => {
  const me = useMe();
  const { pathname, search } = useLocation();
  if (me.data) return <Shell />;
  if (me.isPending) return <SplashScreen />;
  if (me.isError) return <ServiceProblem error={me.error} onRetry={() => void me.refetch()} />;
  return <Navigate to="/login" replace state={{ from: pathname + search }} />;
};

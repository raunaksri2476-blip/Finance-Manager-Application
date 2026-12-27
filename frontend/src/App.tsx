import React, { Suspense, lazy, useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';

const loadLanding = () => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage }));
const loadApp = () => import('./app/AppRoutes');

const LandingPage = lazy(loadLanding);
const PrivacyPage = lazy(() => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const AppRoutes = lazy(loadApp);

// The first screen starts downloading before React does.
const route = window.location.hash.replace(/^#/, '').split('?')[0] || '/';
if (route === '/') void loadLanding();
else if (route !== '/privacy' && route !== '/terms') void loadApp();

export const App: React.FC = () => {
  useEffect(() => {
    // From the landing page, "Log in" should open without a wait.
    const timer = window.setTimeout(() => void loadApp().catch(() => undefined), 4000);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <HashRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="*" element={<AppRoutes />} />
        </Routes>
      </Suspense>
    </HashRouter>
  );
};

export default App;

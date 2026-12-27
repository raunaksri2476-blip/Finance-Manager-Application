import React from 'react';
import { Link } from 'react-router-dom';
import { VynqroLogoMark } from '../../components/Brand/Logo';
import { ApiError } from '../lib/api';
import { Button } from '../ui';

const Center: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="app-root grid place-items-center px-6">
    <div className="app-ambient" />
    <div className="relative flex max-w-[400px] flex-col items-center text-center">{children}</div>
  </div>
);

/** Appears only when an answer takes noticeable time, so a quick check never flashes. */
export const SplashScreen: React.FC = () => (
  <Center>
    <div className="app-fade" style={{ animationDelay: '250ms' }} role="status">
      <VynqroLogoMark className="h-[40px] w-[40px]" />
      <span className="sr-only">Loading</span>
    </div>
  </Center>
);

export const ServiceProblem: React.FC<{ error: unknown; onRetry: () => void }> = ({ error, onRetry }) => (
  <Center>
    <VynqroLogoMark className="h-[36px] w-[36px]" />
    <h1 className="vq-display mt-6 text-[24px]">
      {error instanceof ApiError && error.status === 0 ? 'You seem to be offline' : 'VYNQRO is not available right now'}
    </h1>
    <p className="mt-2 text-[14px] leading-relaxed text-mid">{error instanceof Error ? error.message : 'Please try again in a moment.'}</p>
    <Button variant="primary" className="mt-6" onClick={onRetry}>Try again</Button>
  </Center>
);

/** Catches a crash in one screen, or a screen whose download failed after a new release. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Center>
        <VynqroLogoMark className="h-[36px] w-[36px]" />
        <h1 className="vq-display mt-6 text-[24px]">Something went wrong here</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-mid">Your data is safe. Loading the page again usually fixes this.</p>
        <Button variant="primary" className="mt-6" onClick={() => window.location.reload()}>Reload the page</Button>
      </Center>
    );
  }
}

export const NotFound: React.FC = () => (
  <Center>
    <h1 className="vq-display text-[26px]">This page does not exist</h1>
    <p className="mt-2 text-[14px] text-mid">The link may be old or mistyped.</p>
    <Link to="/dashboard" className="app-press vq-btn-primary mt-6 inline-flex h-11 items-center rounded-xl px-5 text-[14px] font-medium text-white">Go to your dashboard</Link>
  </Center>
);

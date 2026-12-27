import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, ArrowUpRight, RotateCw } from 'lucide-react';
import { formatPercent } from '../lib/format';
import type { Health } from '../lib/types';
import { Button } from './Button';

export * from './Button';
export * from './Field';
export * from './Dialog';
export * from './Popover';
export * from './Select';
export * from './Segmented';
export * from './AnimatedMoney';
export { toast } from './toast';

export const PageHeader: React.FC<{ title: string; subtitle?: React.ReactNode; children?: React.ReactNode }> = ({
  title, subtitle, children
}) => (
  <header className="app-rise mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8">
    <div className="min-w-0">
      <h1 className="vq-display text-[27px] leading-[1.15] md:text-[32px]">{title}</h1>
      {subtitle && <p className="mt-1.5 text-[14px] text-mid">{subtitle}</p>}
    </div>
    {children && <div className="app-no-print flex flex-wrap items-center gap-2.5">{children}</div>}
  </header>
);

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  action?: React.ReactNode;
  /** Position in the page's reveal order. */
  order?: number;
}

export const Card: React.FC<CardProps> = ({ title, action, order, className = '', style, children, ...rest }) => (
  <section
    className={`app-card min-w-0 p-5 md:p-6 ${order !== undefined ? 'app-rise' : ''} ${className}`}
    style={{ ...style, ...(order !== undefined && ({ '--i': order } as React.CSSProperties)) }}
    {...rest}
  >
    {(title || action) && (
      <div className="mb-4 flex min-h-[32px] items-center justify-between gap-3">
        <h2 className="vq-display text-[16px]">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const CardLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="group inline-flex items-center gap-1 rounded text-[13px] text-low transition-colors hover:text-hi">
    {children}
    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
  </Link>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`app-skeleton ${className}`} aria-hidden="true" />
);

/** Placeholder rows with the height of real ones, so nothing moves when data arrives. */
export const SkeletonRows: React.FC<{ rows: number }> = ({ rows }) => (
  <div aria-hidden="true">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="flex h-16 items-center gap-3.5">
        <Skeleton className="h-10 w-10 !rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-36 max-w-[60%]" />
          <Skeleton className="h-3 w-24 max-w-[40%]" />
        </div>
        <Skeleton className="h-4 w-20" />
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ElementType;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
}> = ({ icon: Icon, title, children, action, compact }) => (
  <div className={`flex flex-col items-center text-center ${compact ? 'py-7' : 'py-14 md:py-20'}`}>
    <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-iris/20 bg-iris/[0.09]">
      <Icon className="h-5 w-5 text-iris-soft" strokeWidth={1.7} />
    </div>
    <h3 className="vq-display text-[16px]">{title}</h3>
    {children && <p className="mt-1.5 max-w-[340px] text-[13.5px] leading-relaxed text-mid">{children}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{ error: unknown; onRetry: () => void }> = ({ error, onRetry }) => (
  <div role="alert" className="app-fade flex flex-col items-center py-16 text-center">
    <h3 className="vq-display text-[17px]">This did not load</h3>
    <p className="mt-1.5 max-w-[360px] text-[13.5px] leading-relaxed text-mid">
      {error instanceof Error ? error.message : 'Please try again.'}
    </p>
    <Button className="mt-5" onClick={onRetry}>
      <RotateCw className="h-4 w-4" /> Try again
    </Button>
  </div>
);

export const HEALTH_COLOR: Record<Health, string> = { ok: '#34D399', warning: '#FBBF24', over: '#F87171' };

export const ProgressBar: React.FC<{ percent: number; color?: string; label: string; className?: string }> = ({
  percent, color = '#8B7FF0', label, className = ''
}) => {
  const filled = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(filled)}
      className={`h-1.5 overflow-hidden rounded-full ${className}`}
      style={{ background: `${color}26` }}
    >
      <div
        className="h-full rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ background: color, transform: `translateX(${filled - 100}%)` }}
      />
    </div>
  );
};

/** A change against the previous period. `goodWhen` decides whether it reads as good news. */
export const Delta: React.FC<{ value: number | null; goodWhen: 'up' | 'down'; note?: string }> = ({ value, goodWhen, note }) => {
  if (value === null) return note ? <span className="text-[12.5px] text-low">No earlier data to compare</span> : null;
  const up = value > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const tone = value === 0 ? 'text-mid' : up === (goodWhen === 'up') ? 'text-mint' : 'text-coral';
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1 text-[12.5px] text-low">
      <span className={`inline-flex items-center gap-0.5 font-medium ${tone}`}>
        {value !== 0 && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
        {formatPercent(Math.abs(value))}
        <span className="sr-only">{up ? 'more' : 'less'}</span>
      </span>
      {note}
    </span>
  );
};

import React, { memo, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPercent } from '../lib/format';
import { useMoney } from '../lib/money';
import type { CategoryAmount } from '../lib/types';

const SIZE = 168;
const RADIUS = 70;
const THICKNESS = 15;
const GAP = 2.5;
const LENGTH = 2 * Math.PI * RADIUS;

interface Slice {
  id: string;
  name: string;
  color: string;
  amount: number;
  share: number;
}

/** The largest categories by themselves and the rest as one slice. */
const toSlices = (items: CategoryAmount[], max: number): Slice[] => {
  if (items.length <= max) return items;
  const rest = items.slice(max - 1);
  return [
    ...items.slice(0, max - 1),
    {
      id: '',
      name: `${rest.length} more`,
      color: '#565C69',
      amount: rest.reduce((sum, c) => sum + c.amount, 0),
      share: Math.round(rest.reduce((sum, c) => sum + c.share, 0) * 10) / 10
    }
  ];
};

/** A ring and a list that highlight each other. The list carries every value as text. */
export const CategoryBreakdown: React.FC<{ items: CategoryAmount[]; total: number; range?: string; max?: number }> = memo(
  ({ items, total, range = '', max = 6 }) => {
    const money = useMoney();
    const [active, setActive] = useState<number | null>(null);
    const slices = useMemo(() => toSlices(items, max), [items, max]);

    const arcs = useMemo(() => {
      let start = 0;
      return slices.map((s) => {
        const length = (s.amount / total) * LENGTH;
        const arc = { length: Math.max(1, slices.length > 1 ? length - GAP : length), offset: -start };
        start += length;
        return arc;
      });
    }, [slices, total]);

    const shown = active !== null ? slices[active] : null;
    return (
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-5">
        <div className="relative flex-shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="app-fade -rotate-90">
            {slices.map((s, i) => (
              <circle
                key={s.id || 'rest'}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke={s.color}
                strokeWidth={THICKNESS}
                strokeDasharray={`${arcs[i].length} ${LENGTH}`}
                strokeDashoffset={arcs[i].offset}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                style={{ opacity: active === null || active === i ? 1 : 0.28, transition: 'opacity 160ms ease' }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-6 text-center">
            <div className="truncate text-[12px] text-low">{shown?.name || 'Total spent'}</div>
            <div className="mt-0.5 text-[17px] font-semibold tracking-[-0.02em]">{money.compact(shown?.amount ?? total)}</div>
          </div>
        </div>
        <ul className="min-w-[232px] flex-1">
          {slices.map((s, i) => {
            const row = (
              <>
                <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="min-w-0 flex-1 truncate text-mid">{s.name}</span>
                <span className="app-num font-medium">{money.full(s.amount)}</span>
                <span className="app-num w-12 text-right text-low">{formatPercent(s.share)}</span>
              </>
            );
            const style = `flex h-9 items-center gap-2.5 rounded-lg px-2 text-[13.5px] transition-colors duration-150 ${active === i ? 'bg-white/[0.05]' : ''}`;
            return (
              <li key={s.id || 'rest'} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                {s.id ? <Link to={`/transactions?categoryId=${s.id}${range}`} className={style}>{row}</Link> : <div className={style}>{row}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }
);
CategoryBreakdown.displayName = 'CategoryBreakdown';

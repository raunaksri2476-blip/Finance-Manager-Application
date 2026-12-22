/* Illustrative product visuals (sample data) used by the feature bento. */
import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Landmark, LineChart, PiggyBank, Target } from 'lucide-react';
import { EASE_OUT } from './motion';

/** Visuals are mounted up front and animate once when they scroll into view. */
const VP = { once: true, amount: 0.35 } as const;


/* ─────────────── Visuals (illustrative sample data) ─────────────── */

const rowAnim = (reduced: boolean | null, i: number) => ({
  initial: reduced ? false : { opacity: 0, transform: 'translate3d(0px, 14px, 0)' },
  whileInView: { opacity: 1, transform: 'translate3d(0px, 0px, 0)' },
  viewport: VP,
  transition: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.08 * i, ease: EASE_OUT }
});

export const AccountsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
  <div className="space-y-2.5">
    {[
      { icon: PiggyBank, name: 'Savings', bank: 'Primary · ••4821', amt: '₹4,20,500', pos: true },
      { icon: Landmark, name: 'Checking', bank: 'Salary · ••1067', amt: '₹86,240', pos: true },
      { icon: LineChart, name: 'Investments', bank: 'Mutual funds', amt: '₹9,12,000', pos: true },
      { icon: CreditCard, name: 'Credit card', bank: 'Rewards · ••9930', amt: '−₹12,480', pos: false }
    ].map((a, i) => {
      const Icon = a.icon;
      return (
        <motion.div
          key={a.name}
          {...rowAnim(reduced, i)}
          className="flex items-center gap-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] px-4 py-3 hover:bg-white/[0.05] transition-colors"
        >
          <span className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.07] flex items-center justify-center">
            <Icon className="w-4 h-4 text-[#CBC7E8]" strokeWidth={1.75} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] text-[#F4F5F7]">{a.name}</div>
            <div className="text-[11px] text-[#6E7480]">{a.bank}</div>
          </div>
          <span className={`text-[14px] font-medium tabular-nums ${a.pos ? 'text-[#F4F5F7]' : 'text-[#C4C8D0]'}`}>
            {a.amt}
          </span>
        </motion.div>
      );
    })}
  </div>
);

export const ExpensesVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
  <div className="space-y-4">
    {[
      { cat: 'Housing', amt: '₹22,000', v: 0.82 },
      { cat: 'Groceries', amt: '₹9,450', v: 0.46 },
      { cat: 'Dining', amt: '₹5,440', v: 0.31 },
      { cat: 'Transport', amt: '₹3,180', v: 0.2 },
      { cat: 'Subscriptions', amt: '₹1,296', v: 0.1 }
    ].map((c, i) => (
      <div key={c.cat}>
        <div className="flex justify-between text-[12.5px] mb-1.5">
          <span className="text-[#C4C8D0]">{c.cat}</span>
          <span className="text-[#8E95A2] tabular-nums">{c.amt}</span>
        </div>
        <div className="h-2 rounded-full bg-white/[0.05] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#7870B5] to-[#CBC7E8] origin-left"
            initial={reduced ? { transform: `scaleX(${c.v})` } : { transform: 'scaleX(0)' }}
            viewport={VP}
                whileInView={{ transform: `scaleX(${c.v})` }}
            transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : 0.1 * i, ease: EASE_OUT }}
          />
        </div>
      </div>
    ))}
  </div>
);

const Ring: React.FC<{ value: number; color: string; reduced: boolean | null; delay: number }> = ({
  value,
  color,
  reduced,
  delay
}) => {
  const r = 22;
  const c = 2 * Math.PI * r;
  const v = Math.min(value, 100);
  return (
    <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90" aria-hidden="true">
      <circle cx="28" cy="28" r={r} stroke="rgba(255,255,255,0.07)" strokeWidth="5" fill="none" />
      <motion.circle
        cx="28"
        cy="28"
        r={r}
        stroke={color}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        initial={reduced ? { strokeDashoffset: c * (1 - v / 100) } : { strokeDashoffset: c }}
        viewport={VP}
                whileInView={{ strokeDashoffset: c * (1 - v / 100) }}
        transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : delay, ease: EASE_OUT }}
      />
    </svg>
  );
};

export const BudgetsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
    {[
      { cat: 'Groceries', v: 54, label: 'Healthy', color: '#34D399', spent: '₹6,480 / ₹12,000' },
      { cat: 'Dining', v: 86, label: 'Warning', color: '#F5C26B', spent: '₹6,880 / ₹8,000' },
      { cat: 'Shopping', v: 104, label: 'Exceeded', color: '#F87171', spent: '₹10,400 / ₹10,000' }
    ].map((b, i) => (
      <motion.div
        key={b.cat}
        {...rowAnim(reduced, i)}
        className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4 flex sm:flex-col items-center sm:items-start gap-4 sm:gap-3"
      >
        <div className="relative">
          <Ring value={b.v} color={b.color} reduced={reduced} delay={0.1 * i} />
          <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium text-[#F4F5F7] tabular-nums">
            {b.v}%
          </span>
        </div>
        <div>
          <div className="text-[13.5px] text-[#F4F5F7]">{b.cat}</div>
          <div className="text-[11px] text-[#6E7480] tabular-nums mt-0.5">{b.spent}</div>
          <div className="mt-2 inline-flex items-center gap-1.5 text-[10.5px]" style={{ color: b.color }}>
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: b.color }} />
            {b.label}
          </div>
        </div>
      </motion.div>
    ))}
  </div>
);

export const GoalsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
  <div className="space-y-3">
    {[
      { name: 'Emergency fund', date: 'Mar 2027', saved: '₹2,16,000', v: 0.72 },
      { name: 'Europe trip', date: 'Sep 2027', saved: '₹1,05,000', v: 0.42 },
      { name: 'New laptop', date: 'Feb 2027', saved: '₹88,000', v: 0.93 }
    ].map((g, i) => (
      <motion.div
        key={g.name}
        {...rowAnim(reduced, i)}
        className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Target className="w-4 h-4 text-[#CBC7E8]" strokeWidth={1.75} />
            <span className="text-[13.5px] text-[#F4F5F7]">{g.name}</span>
          </div>
          <span className="text-[11px] text-[#6E7480]">by {g.date}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between text-[12px]">
          <span className="text-[#C4C8D0] tabular-nums">{g.saved}</span>
          <span className={`tabular-nums ${g.v > 0.9 ? 'text-[#34D399]' : 'text-[#8E95A2]'}`}>
            {Math.round(g.v * 100)}%
          </span>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-white/[0.05] overflow-hidden">
          <motion.div
            className={`h-full rounded-full origin-left ${
              g.v > 0.9 ? 'bg-[#34D399]' : 'bg-gradient-to-r from-[#7870B5] to-[#CBC7E8]'
            }`}
            initial={reduced ? { transform: `scaleX(${g.v})` } : { transform: 'scaleX(0)' }}
            viewport={VP}
                whileInView={{ transform: `scaleX(${g.v})` }}
            transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.15 + 0.1 * i, ease: EASE_OUT }}
          />
        </div>
      </motion.div>
    ))}
  </div>
);

export const AnalyticsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => {
  const data = [
    [62, 48],
    [66, 52],
    [64, 46],
    [72, 50],
    [70, 55],
    [78, 49],
    [82, 53],
    [80, 47]
  ];
  const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return (
    <div>
      <div className="flex items-center gap-4 text-[11px] text-[#8E95A2] mb-4">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-[#34D399]" /> Income
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-sm bg-[#8B85B8]" /> Expenses
        </span>
      </div>
      <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 border-b border-white/[0.06] pb-px">
        {data.map(([inc, exp], i) => (
          <div key={i} className="flex-1 h-full flex items-end justify-center gap-1">
            {[
              { v: inc, c: 'bg-[#34D399]/85' },
              { v: exp, c: 'bg-[#8B85B8]/80' }
            ].map((b, j) => (
              <motion.div
                key={j}
                className={`w-full max-w-[14px] rounded-t-[4px] origin-bottom ${b.c}`}
                style={{ height: `${b.v}%` }}
                initial={reduced ? false : { transform: 'scaleY(0)' }}
                viewport={VP}
                whileInView={{ transform: 'scaleY(1)' }}
                transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.05 * i + 0.04 * j, ease: EASE_OUT }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-2 text-[10px] text-[#5F6672]">
        {months.map((m) => (
          <span key={m} className="flex-1 text-center">
            {m}
          </span>
        ))}
      </div>
    </div>
  );
};

export const OverviewVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => {
  const segments = [
    { label: 'Investments', v: 0.58, color: '#CBC7E8' },
    { label: 'Savings', v: 0.27, color: '#8B85B8' },
    { label: 'Cash & checking', v: 0.15, color: '#34D399' }
  ];
  const r = 50;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <div className="relative w-40 h-40 flex-shrink-0">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={r} stroke="rgba(255,255,255,0.05)" strokeWidth="10" fill="none" />
          {segments.map((s, i) => {
            const len = s.v * c - 3;
            const offset = -acc * c;
            acc += s.v;
            return (
              <motion.circle
                key={s.label}
                cx="60"
                cy="60"
                r={r}
                stroke={s.color}
                strokeWidth="10"
                fill="none"
                strokeLinecap="butt"
                strokeDashoffset={offset}
                initial={reduced ? { strokeDasharray: `${len} ${c}` } : { strokeDasharray: `0 ${c}` }}
                viewport={VP}
                whileInView={{ strokeDasharray: `${len} ${c}` }}
                transition={{ duration: reduced ? 0 : 1, delay: reduced ? 0 : 0.2 * i, ease: EASE_OUT }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-[0.16em] text-[#6E7480]">Net worth</span>
          <span className="text-[20px] font-medium text-[#F4F5F7] tabular-nums">₹14.8L</span>
          <span className="text-[10.5px] text-[#34D399]">▲ 3.1%</span>
        </div>
      </div>
      <ul className="w-full space-y-3">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center justify-between text-[13px]">
            <span className="flex items-center gap-2.5 text-[#C4C8D0]">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
            <span className="text-[#8E95A2] tabular-nums">{Math.round(s.v * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
};


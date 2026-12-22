import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Target, TrendingUp, Wallet } from 'lucide-react';
import { EASE_OUT } from './motion';

/*
 * Small, self-contained product UI fragments used as floating visuals on the
 * marketing page. These are illustrative pieces of the interface, never a
 * full dashboard layout. All figures are sample values.
 */

const Sparkline: React.FC<{ points: number[]; color?: string; className?: string }> = ({
  points,
  color = '#34D399',
  className = ''
}) => {
  const reduced = useReducedMotion();
  const w = 120;
  const h = 36;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / (max - min || 1)) * (h - 4) - 2;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const id = `vq-spark-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} />
      <motion.path
        d={d}
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: reduced ? 0 : 1.6, delay: reduced ? 0 : 0.9, ease: EASE_OUT }}
      />
    </svg>
  );
};

export const SavingsFragment: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`vq-glass-strong rounded-2xl p-4 w-[220px] ${className}`}>
    <div className="flex items-center justify-between">
      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#8E95A2]">Saved this month</span>
      <span className="w-6 h-6 rounded-lg bg-[#34D399]/10 border border-[#34D399]/20 flex items-center justify-center">
        <TrendingUp className="w-3.5 h-3.5 text-[#34D399]" strokeWidth={2} />
      </span>
    </div>
    <div className="mt-2 flex items-baseline gap-2">
      <span className="text-[22px] font-medium tracking-[-0.02em] text-[#F4F5F7] tabular-nums">₹18,400</span>
      <span className="text-[11px] font-medium text-[#34D399]">+12.4%</span>
    </div>
    <Sparkline points={[12, 14, 13, 17, 16, 19, 18, 22, 21, 25]} className="mt-2 w-full h-9" />
  </div>
);

export const BudgetRingFragment: React.FC<{ className?: string; value?: number }> = ({
  className = '',
  value = 68
}) => {
  const reduced = useReducedMotion();
  const r = 26;
  const c = 2 * Math.PI * r;
  const gid = `vq-ring-${useId().replace(/:/g, '')}`;
  return (
    <div className={`vq-glass-strong rounded-2xl p-4 w-[200px] ${className}`}>
      <span className="text-[10.5px] uppercase tracking-[0.16em] text-[#8E95A2]">Dining budget</span>
      <div className="mt-3 flex items-center gap-3.5">
        <svg viewBox="0 0 64 64" className="w-14 h-14 -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r={r} stroke="rgba(255,255,255,0.07)" strokeWidth="6" fill="none" />
          <motion.circle
            cx="32"
            cy="32"
            r={r}
            stroke={`url(#${gid})`}
            strokeWidth="6"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={c}
            initial={reduced ? { strokeDashoffset: c * (1 - value / 100) } : { strokeDashoffset: c }}
            animate={{ strokeDashoffset: c * (1 - value / 100) }}
            transition={{ duration: reduced ? 0 : 1.6, delay: reduced ? 0 : 1.1, ease: EASE_OUT }}
          />
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#CBC7E8" />
              <stop offset="100%" stopColor="#7870B5" />
            </linearGradient>
          </defs>
        </svg>
        <div>
          <div className="text-[20px] font-medium text-[#F4F5F7] tabular-nums leading-none">{value}%</div>
          <div className="mt-1.5 text-[11px] text-[#8E95A2]">₹5,440 of ₹8,000</div>
          <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#34D399]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            On track
          </div>
        </div>
      </div>
    </div>
  );
};

export const GoalFragment: React.FC<{ className?: string }> = ({ className = '' }) => {
  const reduced = useReducedMotion();
  return (
    <div className={`vq-glass-strong rounded-2xl p-4 w-[230px] ${className}`}>
      <div className="flex items-center gap-2.5">
        <span className="w-8 h-8 rounded-xl bg-[#8B85B8]/12 border border-[#8B85B8]/25 flex items-center justify-center">
          <Target className="w-4 h-4 text-[#CBC7E8]" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <div className="text-[12.5px] text-[#F4F5F7] font-medium">Emergency fund</div>
          <div className="text-[10.5px] text-[#8E95A2]">Target · Mar 2027</div>
        </div>
      </div>
      <div className="mt-3.5 flex items-baseline justify-between">
        <span className="text-[15px] font-medium text-[#F4F5F7] tabular-nums">₹2,16,000</span>
        <span className="text-[11px] text-[#8E95A2] tabular-nums">72%</span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#7870B5] to-[#CBC7E8] origin-left"
          initial={reduced ? { transform: 'scaleX(0.72)' } : { transform: 'scaleX(0)' }}
          animate={{ transform: 'scaleX(0.72)' }}
          transition={{ duration: reduced ? 0 : 1.5, delay: reduced ? 0 : 1.25, ease: EASE_OUT }}
        />
      </div>
    </div>
  );
};

export const TransactionFragment: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`vq-glass-strong rounded-2xl p-3 w-[240px] space-y-1 ${className}`}>
    {[
      { icon: ArrowDownLeft, label: 'Salary credited', meta: 'Savings · Today', amount: '+₹86,000', pos: true },
      { icon: ArrowUpRight, label: 'Electricity bill', meta: 'Checking · Utilities', amount: '−₹2,340', pos: false }
    ].map((t) => {
      const Icon = t.icon;
      return (
        <div key={t.label} className="flex items-center gap-2.5 px-1.5 py-1.5">
          <span
            className={`w-7 h-7 rounded-lg flex items-center justify-center border ${
              t.pos ? 'bg-[#34D399]/10 border-[#34D399]/20' : 'bg-white/[0.04] border-white/[0.07]'
            }`}
          >
            <Icon className={`w-3.5 h-3.5 ${t.pos ? 'text-[#34D399]' : 'text-[#A1A7B3]'}`} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] text-[#E5E7EB] truncate">{t.label}</div>
            <div className="text-[10px] text-[#6E7480]">{t.meta}</div>
          </div>
          <span className={`text-[12px] font-medium tabular-nums ${t.pos ? 'text-[#34D399]' : 'text-[#C4C8D0]'}`}>
            {t.amount}
          </span>
        </div>
      );
    })}
  </div>
);

export const NetWorthChip: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`vq-glass-strong rounded-full pl-2 pr-4 py-2 inline-flex items-center gap-2.5 ${className}`}>
    <span className="w-7 h-7 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center">
      <Wallet className="w-3.5 h-3.5 text-[#CBC7E8]" />
    </span>
    <span className="text-[11px] text-[#8E95A2]">Net worth</span>
    <span className="text-[13px] font-medium text-[#F4F5F7] tabular-nums">₹14.8L</span>
    <span className="text-[11px] text-[#34D399] tabular-nums">▲ 3.1%</span>
  </div>
);

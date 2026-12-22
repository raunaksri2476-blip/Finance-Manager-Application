import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  CreditCard,
  Landmark,
  LayoutGrid,
  LineChart,
  PieChart,
  PiggyBank,
  Target,
  Wallet
} from 'lucide-react';
import { EASE_OUT } from './motion';
import { Eyebrow, Reveal, RevealHeading } from './primitives';

const AUTO_ADVANCE_MS = 6500;

/* ─────────────── Visuals (illustrative sample data) ─────────────── */

const rowAnim = (reduced: boolean | null, i: number) => ({
  initial: reduced ? false : { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.08 * i, ease: EASE_OUT }
});

const AccountsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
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

const ExpensesVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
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
            initial={reduced ? { scaleX: c.v } : { scaleX: 0 }}
            animate={{ scaleX: c.v }}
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
        animate={{ strokeDashoffset: c * (1 - v / 100) }}
        transition={{ duration: reduced ? 0 : 1.2, delay: reduced ? 0 : delay, ease: EASE_OUT }}
      />
    </svg>
  );
};

const BudgetsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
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

const GoalsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => (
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
            initial={reduced ? { scaleX: g.v } : { scaleX: 0 }}
            animate={{ scaleX: g.v }}
            transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.15 + 0.1 * i, ease: EASE_OUT }}
          />
        </div>
      </motion.div>
    ))}
  </div>
);

const AnalyticsVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => {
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
                initial={reduced ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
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

const OverviewVisual: React.FC<{ reduced: boolean | null }> = ({ reduced }) => {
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
                animate={{ strokeDasharray: `${len} ${c}` }}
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

/* ─────────────── Feature catalogue ─────────────── */

const FEATURES = [
  {
    id: 'accounts',
    icon: Wallet,
    title: 'Every account, one ledger',
    short: 'Accounts',
    body: 'Savings, checking, credit cards, cash and investments organised side by side in INR, with balances that update as you record activity.',
    Visual: AccountsVisual
  },
  {
    id: 'expenses',
    icon: ArrowLeftRight,
    title: 'Spending, understood',
    short: 'Expenses',
    body: 'Record income and expenses with categories, search and date filters. See exactly where money goes without spreadsheets.',
    Visual: ExpensesVisual
  },
  {
    id: 'budgets',
    icon: PieChart,
    title: 'Budgets that keep pace',
    short: 'Budgets',
    body: 'Set monthly limits per category and see healthy, warning and exceeded states the moment your spending changes.',
    Visual: BudgetsVisual
  },
  {
    id: 'goals',
    icon: Target,
    title: 'Goals with a finish line',
    short: 'Goals',
    body: 'Create savings milestones with target dates, log contributions, and watch progress move toward completion.',
    Visual: GoalsVisual
  },
  {
    id: 'analytics',
    icon: BarChart3,
    title: 'Analytics without the noise',
    short: 'Analytics',
    body: 'Compare monthly income against expenses, inspect category distribution and follow trends across time horizons.',
    Visual: AnalyticsVisual
  },
  {
    id: 'overview',
    icon: LayoutGrid,
    title: 'Your whole picture',
    short: 'Net worth',
    body: 'Combined net worth and allocation across every account, so long-term direction is always one glance away.',
    Visual: OverviewVisual
  }
];

export const InteractiveFeatures: React.FC = () => {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tablistRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { amount: 0.35 });
  const autoplay = !reduced && !paused && inView;

  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % FEATURES.length), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(t);
  }, [active, autoplay]);

  // On narrow screens the tabs scroll sideways: keep the active one in view without moving the page.
  useEffect(() => {
    const list = tablistRef.current;
    const tab = tabRefs.current[active];
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    const target = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: reduced ? 'auto' : 'smooth' });
  }, [active, reduced]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    setActive((a) => {
      let n = a;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') n = (a + 1) % FEATURES.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') n = (a - 1 + FEATURES.length) % FEATURES.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = FEATURES.length - 1;
      tabRefs.current[n]?.focus();
      return n;
    });
  }, []);

  const current = FEATURES[active];
  const Visual = current.Visual;

  return (
    <section
      ref={sectionRef}
      id="features"
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20"
      aria-labelledby="vq-features-title"
    >
      <div
        className="absolute right-0 top-1/3 w-[700px] h-[700px] max-w-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(120,112,181,0.12) 0%, rgba(6,7,9,0) 65%)' }}
        aria-hidden="true"
      />
      <div className="relative max-w-6xl mx-auto">
        <div className="max-w-2xl">
          <Eyebrow>Features</Eyebrow>
          <RevealHeading
            id="vq-features-title"
            text={'Six instruments.\nOne *composed* workspace.'}
            className="mt-5 text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] font-medium tracking-[-0.04em] text-[#F4F5F7]"
          />
          <Reveal delay={0.2} as="p" className="mt-5 text-[15px] sm:text-base text-[#8E95A2] leading-relaxed max-w-lg">
            Everything you need to run your personal finances, designed to feel effortless from the
            first entry.
          </Reveal>
        </div>

        <div
          className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Tabs */}
          <div
            ref={tablistRef}
            role="tablist"
            aria-label="VYNQRO features"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="relative lg:col-span-5 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0 snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              const isActive = i === active;
              return (
                <button
                  key={f.id}
                  ref={(el) => (tabRefs.current[i] = el)}
                  role="tab"
                  id={`vq-tab-${f.id}`}
                  aria-selected={isActive}
                  aria-controls="vq-feature-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActive(i)}
                  className={`group relative snap-start flex-shrink-0 lg:flex-shrink text-left rounded-2xl transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70 ${
                    isActive
                      ? 'bg-white/[0.045] border border-white/[0.09]'
                      : 'border border-transparent hover:bg-white/[0.025]'
                  } px-4 py-3 lg:px-5 lg:py-4`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors duration-300 ${
                        isActive
                          ? 'bg-[#8B85B8]/15 border-[#8B85B8]/35 text-[#E4E2F4]'
                          : 'bg-white/[0.03] border-white/[0.06] text-[#8E95A2] group-hover:text-[#C4C8D0]'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </span>
                    <span
                      className={`text-[14px] lg:text-[16px] font-medium tracking-[-0.01em] whitespace-nowrap transition-colors ${
                        isActive ? 'text-[#F4F5F7]' : 'text-[#8E95A2] group-hover:text-[#C4C8D0]'
                      }`}
                    >
                      <span className="lg:hidden">{f.short}</span>
                      <span className="hidden lg:inline">{f.title}</span>
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.p
                          initial={reduced ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={reduced ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <span className="block pt-3 pl-12 text-[13.5px] leading-relaxed text-[#8E95A2]">
                            {f.body}
                          </span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                  {/* autoplay progress */}
                  {isActive && (
                    <span className="absolute left-4 right-4 lg:left-5 lg:right-5 bottom-0 h-px bg-white/[0.06] overflow-hidden" aria-hidden="true">
                      <motion.span
                        key={`${active}-${autoplay}`}
                        className="block h-full bg-gradient-to-r from-[#7870B5] to-[#CBC7E8] origin-left"
                        initial={{ scaleX: autoplay ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: autoplay ? AUTO_ADVANCE_MS / 1000 : 0, ease: 'linear' }}
                      />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Panel */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <div
              id="vq-feature-panel"
              role="tabpanel"
              aria-labelledby={`vq-tab-${current.id}`}
              className="relative vq-glass-strong vq-ring-border rounded-[28px] p-5 sm:p-8 overflow-hidden"
            >
              <div
                className="absolute -top-24 -right-24 w-72 h-72 pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(168,163,201,0.16) 0%, rgba(0,0,0,0) 70%)' }}
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#6E7480]">
                  <Building2 className="w-3.5 h-3.5" />
                  {current.short}
                </div>
                <span className="text-[11px] text-[#5F6672] tabular-nums">
                  {String(active + 1).padStart(2, '0')} / {String(FEATURES.length).padStart(2, '0')}
                </span>
              </div>
              <div className="relative min-h-[330px] sm:min-h-[300px]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.55, ease: EASE_OUT } }}
                    exit={reduced ? undefined : { opacity: 0, y: -8, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
                  >
                    <p className="lg:hidden text-[14px] leading-relaxed text-[#9BA1AD] mb-6">{current.body}</p>
                    <div aria-hidden="true">
                      <Visual reduced={reduced} />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              <p className="relative mt-6 text-[10.5px] text-[#4F5560]">Sample figures for illustration.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

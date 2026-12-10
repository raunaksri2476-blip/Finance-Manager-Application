import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useReducedMotion
} from 'framer-motion';
import {
  LayoutGrid,
  Briefcase,
  Wallet,
  Bookmark,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart2,
  Settings,
  Home,
  Search,
  Bell,
  TrendingUp,
  PiggyBank,
  ArrowDownRight,
  ArrowUpRight
} from 'lucide-react';
import { VynqroLogoMark } from '../Layout/Sidebar';

const CHAPTERS = [
  { id: '01', label: 'Workspace' },
  { id: '02', label: 'Metrics' },
  { id: '03', label: 'Analytics' },
  { id: '04', label: 'Ledger' }
];

const KPI_CARDS = [
  {
    code: 'NET/INR',
    label: 'Total Net Worth',
    icon: Wallet,
    accent: '#8B85B8',
    badge: 'Positive',
    badgePos: true,
    path: 'M2 34 L18 28 L34 30 L50 20 L68 23 L86 12 L104 15 L120 8'
  },
  {
    code: 'INV/INR',
    label: 'Investments',
    icon: TrendingUp,
    accent: '#94A3B8',
    badge: 'Tracked',
    badgePos: true,
    path: 'M2 32 L22 30 L42 26 L62 24 L82 18 L102 19 L120 14'
  },
  {
    code: 'SAV/INR',
    label: 'Savings',
    icon: PiggyBank,
    accent: '#34D399',
    badge: 'Inflow',
    badgePos: true,
    path: 'M2 30 L24 27 L46 21 L68 22 L92 15 L120 10'
  },
  {
    code: 'EXP/INR',
    label: 'Expenses',
    icon: ArrowDownRight,
    accent: '#E06C75',
    badge: 'Outflow',
    badgePos: false,
    path: 'M2 16 L24 22 L48 18 L72 26 L96 24 L120 29'
  }
];

/**
 * Pinned scroll-storytelling dashboard showcase.
 *
 * Smoothness & Performance Refinements:
 * - Drives transforms directly from `scrollYProgress` (1:1 locked to native scroll,
 *   no laggy low-stiffness spring rubber-banding).
 * - Disables scroll-scrubbing completely on `< 1024px` (tablet/mobile) and under
 *   `prefers-reduced-motion`, preventing stuck opacity:0 states on mobile.
 * - Starts with readable baseline opacity on arrival so the frame never looks empty.
 */
export const PinnedDashboardShowcase: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const scrubEnabled = isDesktop && !prefersReducedMotion;

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end']
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!scrubEnabled) return;
    const next = latest < 0.25 ? 0 : latest < 0.52 ? 1 : latest < 0.78 ? 2 : 3;
    setActiveChapter((prev) => (prev === next ? prev : next));
  });

  // 1:1 native-locked transforms (no spring lag or overshoot)
  const frameScale = useTransform(scrollYProgress, [0, 0.16, 0.88, 1], [0.96, 1, 1, 0.99]);
  const topRimOpacity = useTransform(scrollYProgress, [0, 0.25, 0.85, 1], [0.35, 0.9, 0.75, 0.4]);

  // Cards start partially visible (0.35) and lock to 1.0 briskly — never a blank box
  const card0Opacity = useTransform(scrollYProgress, [0.02, 0.18], [0.35, 1]);
  const card0Y = useTransform(scrollYProgress, [0.02, 0.18], [8, 0]);
  const card1Opacity = useTransform(scrollYProgress, [0.08, 0.24], [0.35, 1]);
  const card1Y = useTransform(scrollYProgress, [0.08, 0.24], [8, 0]);
  const card2Opacity = useTransform(scrollYProgress, [0.14, 0.3], [0.35, 1]);
  const card2Y = useTransform(scrollYProgress, [0.14, 0.3], [8, 0]);
  const card3Opacity = useTransform(scrollYProgress, [0.2, 0.36], [0.35, 1]);
  const card3Y = useTransform(scrollYProgress, [0.2, 0.36], [8, 0]);

  const cardMotion = [
    { opacity: card0Opacity, y: card0Y },
    { opacity: card1Opacity, y: card1Y },
    { opacity: card2Opacity, y: card2Y },
    { opacity: card3Opacity, y: card3Y }
  ];

  // Progressive SVG chart drawing (starts at 0.2 so chart is never completely invisible)
  const lineProgress = useTransform(scrollYProgress, [0.22, 0.65], [0.15, 1]);
  const areaOpacity = useTransform(scrollYProgress, [0.35, 0.68], [0.15, 1]);
  const donutProgress = useTransform(scrollYProgress, [0.28, 0.7], [0.2, 1]);
  const ledgerOpacity = useTransform(scrollYProgress, [0.5, 0.74], [0.3, 1]);
  const ledgerY = useTransform(scrollYProgress, [0.5, 0.74], [8, 0]);

  return (
    <section
      id="showcase"
      ref={trackRef}
      className="relative scroll-mt-20 lg:h-[195vh] px-4 sm:px-6 lg:px-8"
      aria-label="VYNQRO dashboard showcase"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-center py-8 lg:py-0 max-w-5xl mx-auto">
        {/* Compact Chapter Progress Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="inline-flex items-center gap-1.5 bg-[#0C0D11] border border-[#20232D] rounded-xl p-1">
            {CHAPTERS.map((chap, idx) => {
              const isActive = !scrubEnabled || activeChapter === idx;
              return (
                <div
                  key={chap.id}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors duration-200 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#171A24] text-[#F4F5F7] border border-[#2B2F3E]'
                      : 'text-[#6E7480] border border-transparent'
                  }`}
                >
                  <span className="font-mono text-[10px] text-[#8B85B8]">{chap.id}</span>
                  <span>{chap.label}</span>
                </div>
              );
            })}
          </div>

          <span className="text-[11px] text-[#6E7480]">
            Illustrative interface preview · No private account data shown
          </span>
        </div>

        {/* Pinned Dashboard Frame */}
        <motion.div
          style={scrubEnabled ? { scale: frameScale } : undefined}
          className="rounded-2xl border border-[#232631] bg-[#08090B] overflow-hidden relative shadow-[0_24px_70px_-14px_rgba(0,0,0,0.85)]"
        >
          {/* Dynamic violet-silver top edge illumination */}
          <motion.div
            style={scrubEnabled ? { opacity: topRimOpacity } : { opacity: 0.7 }}
            className="absolute inset-x-0 top-0 h-px z-20 pointer-events-none"
            aria-hidden="true"
          >
            <div
              className="w-full h-full"
              style={{
                background:
                  'linear-gradient(90deg, transparent 5%, rgba(139,133,184,0.65) 35%, rgba(244,245,247,0.9) 50%, rgba(139,133,184,0.65) 65%, transparent 95%)'
              }}
            />
          </motion.div>

          {/* Browser Chrome Strip */}
          <div className="h-9 bg-[#0C0D11] border-b border-[#1A1D24] px-4 flex items-center justify-between">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#242834]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#242834]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#242834]" />
            </div>
            <div className="text-[10.5px] text-[#6E7480] font-mono">vynqro.app / workspace</div>
            <span className="text-[10px] text-[#7D8391] px-2 py-0.5 rounded bg-[#141720] border border-[#232734]">
              Interface Preview
            </span>
          </div>

          <div className="flex min-h-[430px]">
            {/* Dark Charcoal Sidebar */}
            <div className="hidden md:flex w-48 bg-[#101114] border-r border-[#1B1E26] flex-col p-3.5 select-none flex-shrink-0">
              <div className="flex items-center gap-2 pb-3.5 border-b border-[#1A1D23]">
                <div className="w-7 h-7 rounded-lg bg-[#16181E] border border-[#242832] flex items-center justify-center">
                  <VynqroLogoMark className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11.5px] font-semibold tracking-[0.06em] text-[#F4F5F7]">
                    VYNQRO
                  </div>
                  <div className="text-[9px] text-[#6E7480]">Personal Wealth</div>
                </div>
              </div>

              <div className="py-3 space-y-2.5 text-[10.5px]">
                <div className="space-y-1">
                  <div className="text-[9px] text-[#5F6672] px-2">Overview</div>
                  <div className="vynqro-nav-active rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[#F4F5F7]">
                    <span className="flex items-center gap-2">
                      <LayoutGrid className="w-3.5 h-3.5" /> Dashboard
                    </span>
                    <span className="w-[2px] h-3 rounded-full bg-[#E5E7EB]" />
                  </div>
                </div>

                <div className="space-y-1 text-[#767D8A]">
                  <div className="text-[9px] text-[#5F6672] px-2">Account</div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5" /> Portfolio
                  </div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <Wallet className="w-3.5 h-3.5" /> Accounts
                  </div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <Bookmark className="w-3.5 h-3.5" /> Watchlist
                  </div>
                </div>

                <div className="space-y-1 text-[#767D8A]">
                  <div className="text-[9px] text-[#5F6672] px-2">Activity</div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <ArrowLeftRight className="w-3.5 h-3.5" /> Transactions
                  </div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <PieChart className="w-3.5 h-3.5" /> Budgets
                  </div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <Target className="w-3.5 h-3.5" /> Goals
                  </div>
                </div>

                <div className="space-y-1 text-[#767D8A]">
                  <div className="text-[9px] text-[#5F6672] px-2">Insights</div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <BarChart2 className="w-3.5 h-3.5" /> Analytics
                  </div>
                  <div className="px-2.5 py-1 flex items-center gap-2">
                    <Settings className="w-3.5 h-3.5" /> Settings
                  </div>
                </div>
              </div>
            </div>

            {/* Main Dashboard Canvas */}
            <div className="flex-1 flex flex-col min-w-0 bg-[#08090B]">
              <div className="h-10 border-b border-[#1A1D23] px-4 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-[#8E95A2]">
                  <Home className="w-3.5 h-3.5" />
                  <span>Overview</span>
                  <span className="text-[#3A3F4B]">/</span>
                  <span className="text-[#F4F5F7] font-medium">Wealth Dashboard</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0E1014] border border-[#22252B] text-[#646A76] text-[10px]">
                    <Search className="w-3 h-3" />
                    <span>Search...</span>
                  </div>
                  <div className="w-6 h-6 rounded-md bg-[#0E1014] border border-[#22252B] flex items-center justify-center text-[#8E95A2]">
                    <Bell className="w-3 h-3" />
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 space-y-3.5 flex-1">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-[#6E7480] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#8B85B8]" />
                      <span>Personal Wealth Overview</span>
                    </div>
                    <div className="text-[17px] sm:text-[19px] font-medium text-[#F4F5F7] tracking-[-0.02em]">
                      Your Wealth <span className="text-[#8E95A2]">Overview</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center bg-[#0D0F12] border border-[#22252B] rounded-md p-0.5 text-[10px]">
                    {['7D', '1M', '3M', '1Y', 'ALL'].map((tf, i) => (
                      <span
                        key={tf}
                        className={`px-2 py-0.5 rounded ${
                          i === 4 ? 'bg-[#1D212A] text-[#F4F5F7]' : 'text-[#6E7480]'
                        }`}
                      >
                        {tf}
                      </span>
                    ))}
                  </div>
                </div>

                {/* 4 Scroll-Sequenced KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {KPI_CARDS.map((card, idx) => {
                    const CardIcon = card.icon;
                    return (
                      <motion.div
                        key={card.code}
                        style={
                          scrubEnabled
                            ? { opacity: cardMotion[idx].opacity, y: cardMotion[idx].y }
                            : undefined
                        }
                        className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-3 space-y-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-md bg-[#14171D] border border-[#22252B] flex items-center justify-center text-[#8E95A2] flex-shrink-0">
                            <CardIcon className="w-3 h-3" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-[9px] text-[#646A76] uppercase">{card.code}</div>
                            <div className="text-[11px] font-medium text-[#F4F5F7] truncate">
                              {card.label}
                            </div>
                          </div>
                        </div>

                        <div className="relative pl-2.5 flex items-baseline justify-between gap-1">
                          <span
                            className="absolute left-0 top-0.5 bottom-0.5 w-[2px] rounded-full"
                            style={{ backgroundColor: card.accent }}
                          />
                          <div className="text-[13.5px] font-semibold text-[#F4F5F7] font-financial">
                            ₹••,•••<span className="text-[#5F6672] text-[10.5px]">.00</span>
                          </div>
                          <span
                            className={`text-[9px] font-medium px-1.5 py-0.5 rounded border ${
                              card.badgePos
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
                                : 'bg-rose-500/10 border-rose-500/20 text-[#F87171]'
                            }`}
                          >
                            {card.badge}
                          </span>
                        </div>

                        <svg viewBox="0 0 122 38" className="w-full h-6 overflow-visible" aria-hidden="true">
                          <motion.path
                            d={card.path}
                            fill="none"
                            stroke={card.accent}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={scrubEnabled ? { pathLength: lineProgress } : undefined}
                          />
                        </svg>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Scroll-Drawn Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                  <div className="lg:col-span-2 bg-[#0D0F12] border border-[#22252B] rounded-xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[9.5px] text-[#6E7480]">Wealth Trajectory</div>
                        <div className="text-[12px] font-medium text-[#F4F5F7]">Net Worth Trend</div>
                      </div>
                      <div className="flex items-center gap-3 text-[9.5px] text-[#8E95A2]">
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" /> Inflow
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E06C75]" /> Outflow
                        </span>
                      </div>
                    </div>
                    <svg viewBox="0 0 420 110" className="w-full h-24" aria-hidden="true">
                      <defs>
                        <linearGradient id="pinnedAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8B85B8" stopOpacity="0.24" />
                          <stop offset="100%" stopColor="#8B85B8" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="24" x2="420" y2="24" stroke="#1A1D23" strokeDasharray="3 3" />
                      <line x1="0" y1="56" x2="420" y2="56" stroke="#1A1D23" strokeDasharray="3 3" />
                      <line x1="0" y1="88" x2="420" y2="88" stroke="#1A1D23" strokeDasharray="3 3" />
                      <motion.path
                        d="M0 86 L55 72 L110 76 L175 54 L235 58 L300 32 L360 37 L420 18 L420 110 L0 110 Z"
                        fill="url(#pinnedAreaGrad)"
                        style={scrubEnabled ? { opacity: areaOpacity } : undefined}
                      />
                      <motion.path
                        d="M0 86 L55 72 L110 76 L175 54 L235 58 L300 32 L360 37 L420 18"
                        fill="none"
                        stroke="#A8A3C9"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        style={scrubEnabled ? { pathLength: lineProgress } : undefined}
                      />
                      <motion.circle
                        cx="300"
                        cy="32"
                        r="3.2"
                        fill="#F4F5F7"
                        stroke="#8B85B8"
                        strokeWidth="1.6"
                        style={scrubEnabled ? { opacity: areaOpacity } : undefined}
                      />
                    </svg>
                  </div>

                  <div className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-3.5 flex flex-col justify-between">
                    <div>
                      <div className="text-[9.5px] text-[#6E7480]">Asset Distribution</div>
                      <div className="text-[12px] font-medium text-[#F4F5F7]">
                        Portfolio Allocation
                      </div>
                    </div>
                    <div className="flex items-center justify-center py-1.5">
                      <svg viewBox="0 0 100 100" className="w-20 h-20 -rotate-90" aria-hidden="true">
                        <circle cx="50" cy="50" r="36" fill="none" stroke="#1A1D23" strokeWidth="9" />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="36"
                          fill="none"
                          stroke="#8B85B8"
                          strokeWidth="9"
                          strokeDasharray="112 226"
                          style={scrubEnabled ? { pathLength: donutProgress } : undefined}
                        />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="36"
                          fill="none"
                          stroke="#64748B"
                          strokeWidth="9"
                          strokeDasharray="64 226"
                          strokeDashoffset="-116"
                          style={scrubEnabled ? { pathLength: donutProgress } : undefined}
                        />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="36"
                          fill="none"
                          stroke="#34D399"
                          strokeWidth="9"
                          strokeDasharray="42 226"
                          strokeDashoffset="-184"
                          style={scrubEnabled ? { pathLength: donutProgress } : undefined}
                        />
                      </svg>
                    </div>
                    <div className="flex items-center justify-between text-[9.5px] text-[#8E95A2] pt-2 border-t border-[#1A1D23]">
                      <span>Savings · Checking · Invest</span>
                      <span className="text-[#F4F5F7]">100%</span>
                    </div>
                  </div>
                </div>

                {/* Scroll-Revealed Ledger Strip */}
                <motion.div
                  style={scrubEnabled ? { opacity: ledgerOpacity, y: ledgerY } : undefined}
                  className="bg-[#0D0F12] border border-[#22252B] rounded-xl overflow-hidden"
                >
                  <div className="px-3.5 py-2 border-b border-[#1A1D23] flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#F4F5F7]">Recent Accounts & Activity</span>
                    <span className="text-[10px] text-[#6E7480]">Automatic balance sync</span>
                  </div>
                  <div className="divide-y divide-[#1A1D23] text-[11px]">
                    {[
                      { label: 'Salary Deposit', meta: 'Savings · Income', pos: true },
                      { label: 'Monthly Utilities', meta: 'Checking · Bills', pos: false },
                      { label: 'Investment Contribution', meta: 'Portfolio · Transfer', pos: true }
                    ].map((row) => (
                      <div key={row.label} className="px-3.5 py-2 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-5 h-5 rounded flex items-center justify-center border ${
                              row.pos
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
                                : 'bg-rose-500/10 border-rose-500/20 text-[#F87171]'
                            }`}
                          >
                            {row.pos ? (
                              <ArrowUpRight className="w-3 h-3" />
                            ) : (
                              <ArrowDownRight className="w-3 h-3" />
                            )}
                          </span>
                          <span className="text-[#E5E7EB] font-medium">{row.label}</span>
                          <span className="text-[10px] text-[#646A76] hidden sm:inline">
                            · {row.meta}
                          </span>
                        </div>
                        <span
                          className={`font-financial font-medium ${
                            row.pos ? 'text-[#34D399]' : 'text-[#F87171]'
                          }`}
                        >
                          {row.pos ? '+₹••,•••' : '-₹•,•••'}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

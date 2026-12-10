import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import {
  Wallet,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart2,
  LayoutGrid
} from 'lucide-react';

const FEATURES = [
  {
    num: '01',
    icon: Wallet,
    tag: 'ACCOUNTS',
    title: 'Account Management',
    description:
      'Organise savings, checking, credit cards, cash wallets, and investment accounts in INR (₹) inside one structured view.',
    accent: '#8B85B8',
    metricLabel: 'Multi-account ledger',
    bars: [68, 42, 84, 56]
  },
  {
    num: '02',
    icon: ArrowLeftRight,
    tag: 'EXPENSES',
    title: 'Expense Tracking',
    description:
      'Record inflows and outflows with category tags, instant search, date filters, and automatic balance recalculation.',
    accent: '#E06C75',
    metricLabel: 'Categorised cashflow',
    bars: [38, 62, 48, 74]
  },
  {
    num: '03',
    icon: PieChart,
    tag: 'BUDGETS',
    title: 'Budget Planning',
    description:
      'Define monthly spending limits per category with clear healthy, warning, and exceeded utilisation indicators.',
    accent: '#34D399',
    metricLabel: 'Real-time thresholds',
    bars: [45, 72, 86, 54]
  },
  {
    num: '04',
    icon: Target,
    tag: 'GOALS',
    title: 'Savings Goals',
    description:
      'Set personal savings milestones with target dates, record incremental contributions, and monitor completion progress.',
    accent: '#8B85B8',
    metricLabel: 'Milestone progress',
    bars: [30, 52, 68, 88]
  },
  {
    num: '05',
    icon: BarChart2,
    tag: 'ANALYTICS',
    title: 'Financial Analytics',
    description:
      'Inspect monthly income vs. expenses, category distributions, and wealth trends across selectable time horizons.',
    accent: '#94A3B8',
    metricLabel: 'Timeframe insights',
    bars: [50, 64, 78, 92]
  },
  {
    num: '06',
    icon: LayoutGrid,
    tag: 'OVERVIEW',
    title: 'Wealth Overview',
    description:
      'See combined net worth, sortable holdings, recent transactions, and budget health in a calm obsidian workspace.',
    accent: '#34D399',
    metricLabel: 'Unified command centre',
    bars: [60, 74, 82, 95]
  }
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Horizontal scroll-driven feature presentation on desktop (`lg:`).
 *
 * Smoothness & Performance Refinements:
 * - Tracks `scrollYProgress` 1:1 (no sluggish spring lag or post-scroll drift).
 * - Measures exact pixel travel distance (`railWidth - viewportWidth`) on mount & resize
 *   so Card 06 finishes cleanly at the right edge on every desktop screen size.
 * - Uses pure feathered radial-gradient (zero CSS `filter: blur()` repaint cost).
 * - Automatically renders a clean responsive grid on tablet/mobile or under reduced motion.
 */
export const HorizontalFeaturesSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [maxShiftPx, setMaxShiftPx] = useState(1180);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const measure = () => {
      if (!viewportRef.current || !railRef.current) return;
      const overflow = railRef.current.scrollWidth - viewportRef.current.clientWidth;
      setMaxShiftPx(Math.max(0, overflow));
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [prefersReducedMotion]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end']
  });

  // 1:1 native-scroll-locked horizontal shift in exact pixels
  const trackX = useTransform(scrollYProgress, [0.03, 0.95], [0, -maxShiftPx]);

  return (
    <section
      id="features"
      className="relative border-t border-[#161922] scroll-mt-16"
      aria-label="VYNQRO core features"
    >
      {/* DESKTOP: Scroll-scrubbed horizontal storytelling rail */}
      {!prefersReducedMotion && (
        <div ref={sectionRef} className="hidden lg:block relative h-[215vh]">
          <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
            {/* Pure feathered radial gradient (zero filter:blur cost) */}
            <div
              className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-[780px] h-[360px] pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(139,133,184,0.14) 0%, rgba(6,7,9,0) 70%)'
              }}
              aria-hidden="true"
            />

            <div className="max-w-6xl w-full mx-auto px-8 mb-10 flex items-end justify-between gap-6 relative z-10">
              <div className="space-y-2.5 max-w-xl">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                  Core Capabilities
                </div>
                <h2 className="text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
                  Six modules. One calm system.
                </h2>
              </div>
              <p className="text-sm text-[#8E95A2] max-w-sm leading-relaxed">
                Scroll to explore how every part of VYNQRO works together to bring structure to
                your finances.
              </p>
            </div>

            {/* Horizontal Card Rail */}
            <div
              ref={viewportRef}
              className="relative z-10 w-full overflow-hidden"
            >
              <motion.div
                ref={railRef}
                style={{ x: trackX }}
                className="flex gap-5 w-max pl-[max(2rem,calc((100vw-72rem)/2+2rem))] pr-[max(2rem,calc((100vw-72rem)/2+2rem))] will-change-transform"
              >
                {FEATURES.map((feat) => {
                  const FeatIcon = feat.icon;
                  return (
                    <div
                      key={feat.title}
                      className="group relative w-[380px] xl:w-[400px] flex-shrink-0 bg-[#0B0D11] border border-[#1E212B] hover:border-[#303546] rounded-2xl p-7 flex flex-col justify-between gap-7 transition-colors duration-200 overflow-hidden"
                    >
                      <div
                        className="absolute inset-x-0 top-0 h-px opacity-50 group-hover:opacity-100 transition-opacity duration-200"
                        style={{
                          background: `linear-gradient(90deg, transparent 0%, ${feat.accent}88 50%, transparent 100%)`
                        }}
                        aria-hidden="true"
                      />

                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <div className="w-11 h-11 rounded-xl bg-[#13161E] border border-[#232734] flex items-center justify-center text-[#E5E7EB] group-hover:border-[#383F52] transition-colors duration-200">
                            <FeatIcon
                              className="w-5 h-5 transition-transform duration-200 group-hover:scale-105"
                              strokeWidth={1.65}
                            />
                          </div>
                          <span className="text-[11px] font-mono tracking-[0.12em] text-[#646A76]">
                            {feat.num} / 06 · {feat.tag}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <h3 className="text-xl font-medium text-[#F4F5F7] tracking-[-0.02em]">
                            {feat.title}
                          </h3>
                          <p className="text-[13.5px] text-[#8E95A2] leading-relaxed">
                            {feat.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#181B24] space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] text-[#6E7480]">
                          <span>{feat.metricLabel}</span>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: feat.accent }} />
                        </div>
                        <div className="grid grid-cols-4 gap-2 items-end h-10">
                          {feat.bars.map((h, i) => (
                            <div
                              key={i}
                              className="rounded-sm bg-[#151822] overflow-hidden h-full flex items-end"
                            >
                              <div
                                className="w-full rounded-sm opacity-75 group-hover:opacity-100 transition-opacity duration-200"
                                style={{ height: `${h}%`, backgroundColor: feat.accent }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </div>

            {/* Bottom Scroll Progress Track */}
            <div className="max-w-6xl w-full mx-auto px-8 mt-10 relative z-10 flex items-center gap-4">
              <span className="text-[10.5px] font-mono text-[#6E7480] uppercase tracking-wider">
                Scroll Progress
              </span>
              <div className="flex-1 h-[2px] bg-[#1A1D26] rounded-full overflow-hidden">
                <motion.div
                  className="h-full origin-left bg-gradient-to-r from-[#5D568E] via-[#A8A3C9] to-[#E5E7EB]"
                  style={{ scaleX: scrollYProgress }}
                />
              </div>
              <span className="text-[10.5px] font-mono text-[#8E95A2]">01 — 06</span>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE / TABLET (and reduced-motion fallback): Clean vertical/grid layout */}
      <div className={`${prefersReducedMotion ? 'block' : 'lg:hidden'} py-20 sm:py-24 px-4 sm:px-6`}>
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="max-w-xl space-y-2.5">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
              Core Capabilities
            </div>
            <h2 className="text-3xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
              Six modules. One calm system.
            </h2>
            <p className="text-sm text-[#8E95A2] leading-relaxed">
              Every part of VYNQRO works together to bring structure and visibility to your personal
              finances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FEATURES.map((feat, idx) => {
              const FeatIcon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.36,
                    delay: prefersReducedMotion ? 0 : idx * 0.04,
                    ease: EASE_OUT
                  }}
                  className="bg-[#0B0D11] border border-[#1E212B] rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#13161E] border border-[#232734] flex items-center justify-center text-[#D1D5DB]">
                      <FeatIcon className="w-[18px] h-[18px]" strokeWidth={1.7} />
                    </div>
                    <span className="text-[10px] font-mono tracking-[0.12em] text-[#646A76]">
                      {feat.num} · {feat.tag}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[17px] font-medium text-[#F4F5F7]">{feat.title}</h3>
                    <p className="text-[13.5px] text-[#8E95A2] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

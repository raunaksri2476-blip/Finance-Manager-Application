import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeftRight, BarChart3, CreditCard, PieChart, PiggyBank, Target } from 'lucide-react';
import { EASE_OUT, useSmoothProgress, VIEWPORT_ONCE } from './motion';
import { RevealHeading } from './primitives';
import { BudgetRingFragment, GoalFragment, NetWorthChip, SavingsFragment } from './ProductFragments';

const TAGS = [
  { icon: CreditCard, label: 'Accounts' },
  { icon: ArrowLeftRight, label: 'Transactions' },
  { icon: PieChart, label: 'Budgets' },
  { icon: Target, label: 'Goals' },
  { icon: BarChart3, label: 'Reports' },
  { icon: PiggyBank, label: 'Net worth' }
];

/**
 * First light chapter. It rises over the pinned hero with a rounded edge,
 * then introduces the product with a composed visual and a short statement.
 */
export const ProductIntro: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: raw } = useScroll({ target: visualRef, offset: ['start end', 'end start'] });
  const p = useSmoothProgress(raw);
  const frontY = useTransform(p, [0, 1], [60, -60]);
  const backY = useTransform(p, [0, 1], [24, -24]);
  const auroraY = useTransform(p, [0, 1], [-30, 30]);

  return (
    <section
      ref={ref}
      id="product"
      className="relative z-20 vq-light rounded-t-[32px] sm:rounded-t-[48px] -mt-10 sm:-mt-12 shadow-[0_-24px_48px_-24px_rgba(0,0,0,0.6)] scroll-mt-20"
      aria-labelledby="vq-product-title"
    >
      {/* soft lavender wash */}
      <div
        className="absolute inset-x-0 top-0 h-[420px] rounded-t-[inherit] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(139,127,240,0.12) 0%, rgba(245,245,248,0) 70%)' }}
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-24 sm:pb-36">
        <div className="text-center flex flex-col items-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 10px, 0)' }}
            whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.8, ease: EASE_OUT }}
            className="inline-flex items-center gap-1 rounded-full bg-white border border-black/[0.06] p-1 text-[12px] vq-body shadow-sm"
          >
            <span className="rounded-full bg-[#0B0C10] text-white px-3 py-1">What it is</span>
            <span className="px-3 py-1 text-[#5D6372]">Why it feels different</span>
          </motion.div>

          <RevealHeading
            id="vq-product-title"
            tone="light"
            text={'All your money,\nin one *calm* place.'}
            className="mt-7 vq-display text-[34px] sm:text-[48px] lg:text-[56px] leading-[1.08] text-[#0B0C10]"
          />
        </div>

        <div className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Product visual */}
          <motion.div
            ref={visualRef}
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(-60px, 0px, 0) scale(0.96)' }}
            whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="relative aspect-[5/4] sm:aspect-[16/11] rounded-[28px] overflow-hidden bg-[#08080C] shadow-[0_40px_90px_-40px_rgba(36,30,90,0.6)]">
              <motion.div
                className="absolute -inset-[15%] will-change-transform"
                style={reduced ? undefined : { y: auroraY }}
                aria-hidden="true"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(ellipse 50% 40% at 25% 20%, rgba(139,127,240,0.55) 0%, rgba(139,127,240,0) 60%), radial-gradient(ellipse 45% 35% at 80% 85%, rgba(52,211,153,0.22) 0%, rgba(52,211,153,0) 60%), radial-gradient(ellipse 70% 50% at 60% 40%, rgba(80,60,180,0.35) 0%, rgba(8,8,12,0) 70%)'
                  }}
                />
              </motion.div>
              <div className="absolute inset-0 vq-grid opacity-30" aria-hidden="true" />

              <motion.div
                className="absolute left-[7%] top-[12%] will-change-transform"
                style={reduced ? undefined : { y: backY }}
                aria-hidden="true"
              >
                <BudgetRingFragment className="scale-[0.85] sm:scale-100 origin-top-left" />
              </motion.div>
              <motion.div
                className="absolute right-[6%] top-[8%] will-change-transform hidden sm:block"
                style={reduced ? undefined : { y: backY }}
                aria-hidden="true"
              >
                <NetWorthChip />
              </motion.div>
              <motion.div
                className="absolute right-[7%] bottom-[12%] will-change-transform"
                style={reduced ? undefined : { y: frontY }}
                aria-hidden="true"
              >
                <SavingsFragment className="scale-[0.9] sm:scale-110 origin-bottom-right" />
              </motion.div>
              <motion.div
                className="absolute left-[9%] bottom-[10%] will-change-transform hidden sm:block"
                style={reduced ? undefined : { y: frontY }}
                aria-hidden="true"
              >
                <GoalFragment />
              </motion.div>
              <span className="absolute left-5 bottom-4 text-[10px] text-white/30 vq-body">Sample figures</span>
            </div>
          </motion.div>

          {/* Copy */}
          <div className="lg:col-span-5">
            <motion.p
              initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 16px, 0)' }}
              whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.9, delay: 0.1, ease: EASE_OUT }}
              className="vq-body text-[17px] sm:text-[19px] leading-[1.6] text-[#0B0C10]"
            >
              VYNQRO brings savings, checking, cards, cash and investments into one structured view.
            </motion.p>
            <motion.p
              initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 16px, 0)' }}
              whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT }}
              className="mt-4 vq-body text-[15px] leading-[1.7] text-[#5D6372]"
            >
              Record income and expenses, and balances, budgets and goals update on their own. You get a
              clear picture of where your money is and where it is heading, without spreadsheets.
            </motion.p>

            <ul className="mt-9 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {TAGS.map((t, i) => {
                const Icon = t.icon;
                return (
                  <motion.li
                    key={t.label}
                    initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 12px, 0)' }}
                    whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.7, delay: 0.25 + i * 0.05, ease: EASE_OUT }}
                  >
                    <div className="vq-lift-light flex items-center gap-2 rounded-xl bg-white border border-black/[0.06] px-3 py-2.5 text-[13px] text-[#2A2D36] vq-body">
                      <Icon className="w-4 h-4 text-[#6F63E6]" strokeWidth={1.8} />
                      {t.label}
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

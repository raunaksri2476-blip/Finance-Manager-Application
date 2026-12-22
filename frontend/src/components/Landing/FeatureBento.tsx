import React, { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, Gauge, Layers, PieChart, Receipt, Target } from 'lucide-react';
import { VIEWPORT_ONCE } from './motion';
import { RevealHeading, Reveal } from './primitives';
import {
  AccountsVisual,
  AnalyticsVisual,
  BudgetsVisual,
  ExpensesVisual,
  GoalsVisual,
  OverviewVisual
} from './FeatureVisuals';

type Card = {
  icon: React.ElementType;
  kicker: string;
  title: string;
  body: string;
  Visual: React.FC<{ reduced: boolean | null }>;
  span: string;
};

const CARDS: Card[] = [
  {
    icon: Layers,
    kicker: 'Accounts',
    title: 'Every account, one balance sheet',
    body: 'Savings, checking, cash, cards and investments side by side, updated the moment you record a transaction.',
    Visual: AccountsVisual,
    span: 'lg:col-span-7'
  },
  {
    icon: PieChart,
    kicker: 'Net worth',
    title: 'Your whole picture, at a glance',
    body: 'See how your wealth is distributed and how it moves.',
    Visual: OverviewVisual,
    span: 'lg:col-span-5'
  },
  {
    icon: Gauge,
    kicker: 'Budgets',
    title: 'Budgets that warn you early',
    body: 'Healthy, warning and exceeded states for every category.',
    Visual: BudgetsVisual,
    span: 'lg:col-span-5'
  },
  {
    icon: BarChart3,
    kicker: 'Analytics',
    title: 'Income and spending, month by month',
    body: 'Trends you can read in a second, without spreadsheets.',
    Visual: AnalyticsVisual,
    span: 'lg:col-span-7'
  },
  {
    icon: Receipt,
    kicker: 'Expenses',
    title: 'Know where it goes',
    body: 'Categorised spending, ranked by what matters.',
    Visual: ExpensesVisual,
    span: 'lg:col-span-6'
  },
  {
    icon: Target,
    kicker: 'Goals',
    title: 'Goals with a finish line',
    body: 'Targets, dates and progress for the things you are saving for.',
    Visual: GoalsVisual,
    span: 'lg:col-span-6'
  }
];

/** One bento card: rises in, then mounts its visual so the visual animates on arrival. */
const BentoCard: React.FC<{ card: Card; index: number }> = ({ card, index }) => {
  const reduced = useReducedMotion();
  const Icon = card.icon;
  const { Visual } = card;

  // Cursor spotlight: moves a pre-painted glow with a transform (no repaint, no React state).
  const spotRef = useRef<HTMLSpanElement>(null);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const spot = spotRef.current;
    if (!spot || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    spot.style.transform = `translate3d(${e.clientX - r.left - 210}px, ${e.clientY - r.top - 210}px, 0)`;
  };

  return (
    <motion.article
      className={`${card.span} min-w-0`}
      initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 48px, 0) scale(0.97)' }}
      whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : (index % 2) * 0.12, ease: [0.16, 1, 0.3, 1] }}
    >
      <div onPointerMove={onMove} className="vq-bento group relative h-full rounded-[28px] p-6 sm:p-8 overflow-hidden">
        <span ref={spotRef} className="vq-bento-spot" aria-hidden="true" />
        <div className="flex items-center gap-2.5 text-[12px] text-[#A8A3C9]">
          <span className="w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center">
            <Icon className="w-3.5 h-3.5 text-[#CBC7E8]" strokeWidth={1.8} />
          </span>
          {card.kicker}
        </div>
        <h3 className="vq-display mt-5 text-[21px] sm:text-[23px] leading-[1.2] text-[#F4F5F7]">{card.title}</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-[#8E95A2] max-w-md">{card.body}</p>
        <div className="mt-7 min-h-[200px]">
          <Visual reduced={reduced} />
        </div>
      </div>
    </motion.article>
  );
};

export const FeatureBento: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-24 sm:pb-32">
    <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-end">
      <div className="lg:col-span-7">
        <Reveal className="text-[12px] uppercase tracking-[0.22em] text-[#A8A3C9]">Features</Reveal>
        <RevealHeading
          id="vq-features-title"
          text={'Built for the way money\n*actually* moves.'}
          className="vq-display mt-5 text-[34px] leading-[1.08] sm:text-[48px] lg:text-[56px] text-[#F4F5F7]"
        />
      </div>
      <Reveal delay={0.2} as="p" className="lg:col-span-5 text-[15px] sm:text-[16px] leading-relaxed text-[#8E95A2] lg:pb-2">
        Six focused tools that share one ledger, so a single transaction updates your balances, budgets, goals and
        reports together.
      </Reveal>
    </div>

    <div className="mt-14 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      {CARDS.map((c, i) => (
        <BentoCard key={c.title} card={c} index={i} />
      ))}
    </div>
    <p className="mt-6 text-[11.5px] text-[#5F6672]">Illustrative sample figures.</p>
  </div>
);

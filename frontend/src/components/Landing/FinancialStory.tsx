import React, { useId, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from 'framer-motion';
import { EASE_OUT, useSmoothProgress } from './motion';
import { CountUp, Eyebrow, RevealHeading } from './primitives';

const CHAPTERS = [
  {
    month: 'Month 01',
    title: 'Clarity arrives.',
    body: 'Every account sits in one place. For the first time, the full picture of what you own and owe is visible at a glance.',
    stat: { label: 'Accounts unified', value: 5, suffix: '' }
  },
  {
    month: 'Month 03',
    title: 'Spending finds its shape.',
    body: 'Category budgets reveal patterns. Small leaks become obvious, and limits start guiding everyday decisions.',
    stat: { label: 'Budgets on track', value: 92, suffix: '%' }
  },
  {
    month: 'Month 06',
    title: 'Saving becomes a habit.',
    body: 'Goals with deadlines turn intention into routine. Contributions land every month without second thoughts.',
    stat: { label: 'Savings rate', value: 34, suffix: '%' }
  },
  {
    month: 'Month 12',
    title: 'Momentum compounds.',
    body: 'A year of calm, consistent decisions. Net worth trends upward and the next milestone already feels within reach.',
    stat: { label: 'Net-worth growth', value: 2.4, suffix: '×' }
  }
];

// Growth curve inside a 600 × 260 viewBox, built through the chapter milestones.
const POINTS: Array<[number, number]> = [
  [10, 232],
  [90, 224],
  [170, 204],
  [260, 186],
  [380, 128],
  [480, 92],
  [590, 26]
];
const DOT_INDEXES = [0, 2, 4, 6];
const DOTS = DOT_INDEXES.map((i) => ({ x: POINTS[i][0], y: POINTS[i][1] }));

// Catmull-Rom to cubic Bézier for a smooth line that passes through every point.
const CURVE = POINTS.reduce((d, p, i, arr) => {
  if (i === 0) return `M${p[0]},${p[1]}`;
  const p0 = arr[i - 2] ?? arr[i - 1];
  const p1 = arr[i - 1];
  const p2 = p;
  const p3 = arr[i + 1] ?? p;
  const c1x = p1[0] + (p2[0] - p0[0]) / 6;
  const c1y = p1[1] + (p2[1] - p0[1]) / 6;
  const c2x = p2[0] - (p3[0] - p1[0]) / 6;
  const c2y = p2[1] - (p3[1] - p1[1]) / 6;
  return `${d} C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0]},${p2[1]}`;
}, '');

const Chart: React.FC<{ line: MotionValue<number> | null; activeIndex: number }> = ({ line, activeIndex }) => {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const strokeId = `vq-story-stroke-${uid}`;
  const fillId = `vq-story-fill-${uid}`;
  const fallback = useTransform(() => 1);
  const fillOpacity = useTransform(line ?? fallback, [0, 0.7], [0, 1]);
  return (
    <div className="relative vq-glass-strong vq-ring-border rounded-[28px] p-5 sm:p-7 overflow-hidden">
      <div
        className="absolute inset-x-0 -bottom-24 h-64 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 70% 100%, rgba(52,211,153,0.12) 0%, rgba(0,0,0,0) 70%)' }}
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="text-[10.5px] uppercase tracking-[0.18em] text-[#6E7480]">Net worth · illustrative</div>
          <div className="mt-2 text-3xl sm:text-[40px] font-medium tracking-[-0.03em] text-[#F4F5F7] tabular-nums">
            ₹<CountUp value={14.8} decimals={1} suffix="L" duration={2.2} />
          </div>
        </div>
        <div className="text-right">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#34D399]/10 border border-[#34D399]/25 px-2.5 py-1 text-[11.5px] text-[#34D399] tabular-nums">
            ▲ <CountUp value={138} suffix="%" duration={2.2} /> YoY
          </div>
        </div>
      </div>

      <svg viewBox="0 0 600 260" className="relative mt-6 w-full h-auto" aria-hidden="true">
        <defs>
          <linearGradient id={strokeId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#7870B5" />
            <stop offset="60%" stopColor="#CBC7E8" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#8B85B8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#8B85B8" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 6" />
        ))}
        <motion.path
          d={`${CURVE} L590,260 L10,260 Z`}
          fill={`url(#${fillId})`}
          style={line ? { opacity: fillOpacity } : undefined}
        />
        {line === null ? (
          <motion.path
            d={CURVE}
            stroke={`url(#${strokeId})`}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            initial={reduced ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: reduced ? 0 : 2, ease: EASE_OUT }}
          />
        ) : (
          <motion.path
            d={CURVE}
            stroke={`url(#${strokeId})`}
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            style={{ pathLength: line }}
          />
        )}
        {DOTS.map((d, i) => {
          const on = line === null || i <= activeIndex;
          return (
            <g key={i}>
              <motion.circle
                cx={d.x}
                cy={d.y}
                r="14"
                fill={i === 3 ? 'rgba(52,211,153,0.15)' : 'rgba(168,163,201,0.15)'}
                initial={false}
                animate={{ scale: on && i === activeIndex ? 1 : 0, opacity: on && i === activeIndex ? 1 : 0 }}
                style={{ transformOrigin: `${d.x}px ${d.y}px` }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              />
              <motion.circle
                cx={d.x}
                cy={d.y}
                r="5"
                fill="#060709"
                stroke={i === 3 ? '#34D399' : '#CBC7E8'}
                strokeWidth="2"
                initial={false}
                animate={{ opacity: on ? 1 : 0.15 }}
                transition={{ duration: 0.3 }}
              />
            </g>
          );
        })}
      </svg>
      <div className="relative mt-3 flex justify-between text-[10.5px] text-[#5F6672]">
        {CHAPTERS.map((c, i) => (
          <span key={c.month} className={i <= activeIndex ? 'text-[#A1A7B3]' : ''}>
            {c.month.replace('Month ', 'M')}
          </span>
        ))}
      </div>
    </div>
  );
};

/**
 * A planet-like sphere rises from below the fold with a violet rim light while
 * the statement above it sharpens in. Only transform and opacity animate; the
 * gradients are painted once.
 */
const StorySphere: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const p = useSmoothProgress(raw);
  const y = useTransform(p, [0, 0.55], ['38%', '0%']);
  const scale = useTransform(p, [0, 0.55], [0.86, 1]);
  const glow = useTransform(p, [0.1, 0.5], [0, 1]);

  return (
    <div ref={ref} className="relative overflow-hidden pt-24 sm:pt-32">
      <div className="relative z-10 max-w-3xl mx-auto px-4 text-center flex flex-col items-center">
        <Eyebrow>The financial story</Eyebrow>
        <RevealHeading
          text={'Small decisions, made calmly,\n*compound* into wealth.'}
          className="vq-display mt-5 text-[30px] leading-[1.1] sm:text-[46px] lg:text-[54px] text-[#F4F5F7]"
        />
        <p className="mt-6 text-[15px] sm:text-[16px] leading-relaxed text-[#8E95A2] max-w-lg">
          VYNQRO keeps every number in the same frame, so progress becomes something you can see, month after month.
        </p>
      </div>
      <div className="relative h-[300px] sm:h-[420px] lg:h-[480px] mt-6 pointer-events-none" aria-hidden="true">
        <motion.div
          className="absolute left-1/2 top-0 w-[900px] sm:w-[1200px] lg:w-[1500px] aspect-square -ml-[450px] sm:-ml-[600px] lg:-ml-[750px] will-change-transform"
          style={reduced ? undefined : { y, scale }}
        >
          {/* rim halo */}
          <motion.div
            className="absolute -inset-[6%] rounded-full will-change-[opacity]"
            style={{
              background:
                'radial-gradient(closest-side, rgba(139,127,240,0) 86%, rgba(139,127,240,0.55) 93%, rgba(139,127,240,0) 100%)',
              ...(reduced ? {} : { opacity: glow })
            }}
          />
          {/* body */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 0%, #1A1830 0%, #0D0C16 22%, #060709 48%)',
              boxShadow: 'inset 0 2px 0 rgba(203,199,232,0.55), inset 0 24px 60px -20px rgba(139,127,240,0.55)'
            }}
          />
          {/* surface grid */}
          <div
            className="absolute inset-0 rounded-full opacity-[0.35]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(203,199,232,0.25) 0%, rgba(0,0,0,0) 40%), repeating-radial-gradient(circle at 50% 120%, rgba(255,255,255,0) 0 46px, rgba(255,255,255,0.05) 46px 47px)',
              WebkitMaskImage: 'linear-gradient(180deg, #000 0%, transparent 35%)',
              maskImage: 'linear-gradient(180deg, #000 0%, transparent 35%)'
            }}
          />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#060709]" />
        {/* emerald horizon spark */}
        <div className="absolute left-1/2 top-[2px] -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-[#34D399]/70 to-transparent" />
      </div>
    </div>
  );
};

export const FinancialStory: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const scrollYProgress = useSmoothProgress(raw);
  const line = useTransform(scrollYProgress, [0.05, 0.85], [0.001, 1], { clamp: true });

  useMotionValueEvent(line, 'change', (v) => {
    const next = v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.85 ? 2 : 3;
    setActive((prev) => (prev === next ? prev : next));
  });

  const header = (
    <div className="max-w-2xl">
      <Eyebrow>Twelve months</Eyebrow>
      <RevealHeading
        text={'A year from now,\nyou will *thank* yourself.'}
        className="vq-display mt-5 text-[34px] leading-[1.08] sm:text-[48px] lg:text-[52px] text-[#F4F5F7]"
      />
    </div>
  );

  /* Reduced motion or small screens: simple stacked narrative */
  const stacked = (
    <div className="mt-14 grid grid-cols-1 gap-10">
      <Chart line={null} activeIndex={3} />
      <ol className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {CHAPTERS.map((c, i) => (
          <motion.li
            key={c.month}
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 18px, 0)' }}
            whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.06 * i, ease: EASE_OUT }}
          >
            <div className="h-full vq-glass vq-lift rounded-2xl p-5">
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#8B85B8]">{c.month}</div>
            <div className="mt-2 text-[18px] font-medium text-[#F4F5F7]">{c.title}</div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#8E95A2]">{c.body}</p>
            <div className="mt-4 text-[22px] font-medium text-[#34D399] tabular-nums">
              <CountUp value={c.stat.value} decimals={c.stat.value % 1 ? 1 : 0} suffix={c.stat.suffix} />
              <span className="ml-2 text-[11px] font-normal text-[#6E7480]">{c.stat.label}</span>
            </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );

  if (reduced) {
    return (
      <section id="story" className="relative scroll-mt-20" aria-label="The financial story">
        <StorySphere />
        <div className="max-w-6xl mx-auto py-24 sm:py-32 px-4 sm:px-6 lg:px-8">
          {header}
          {stacked}
        </div>
      </section>
    );
  }

  const chapter = CHAPTERS[active];

  return (
    <section id="story" className="relative scroll-mt-20" aria-label="The financial story">
      <StorySphere />
      {/* Mobile, tablet and short desktop screens */}
      <div className="lg:[@media(min-height:740px)]:hidden pt-4 pb-24 sm:pb-32 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          {header}
          {stacked}
        </div>
      </div>

      {/* Desktop pinned sequence */}
      <div ref={ref} className="hidden lg:[@media(min-height:740px)]:block relative h-[300vh] px-8">
        <div className="sticky top-0 h-screen flex flex-col justify-center max-w-6xl mx-auto pt-16">
          {header}
          <div className="mt-14 grid grid-cols-12 gap-12 items-center">
            <div className="col-span-5">
              <div className="flex gap-1.5 mb-8" aria-hidden="true">
                {CHAPTERS.map((_, i) => (
                  <span key={i} className="h-[3px] flex-1 rounded-full bg-white/[0.07] overflow-hidden">
                    <motion.span
                      className="block h-full bg-[#CBC7E8] origin-left"
                      initial={false}
                      animate={{ scaleX: i < active ? 1 : i === active ? 0.999 : 0 }}
                      transition={{ duration: 0.5, ease: EASE_OUT }}
                    />
                  </span>
                ))}
              </div>
              <div className="relative min-h-[260px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={chapter.month}
                    initial={{ opacity: 0, transform: 'translate3d(0px, 16px, 0)' }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } }}
                    exit={{ opacity: 0, y: -10, transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
                  >
                    <div className="text-[12px] uppercase tracking-[0.22em] text-[#8B85B8]">{chapter.month}</div>
                    <h3 className="vq-display mt-3 text-[32px] leading-tight text-[#F4F5F7]">
                      {chapter.title}
                    </h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-[#8E95A2] max-w-md">{chapter.body}</p>
                    <div className="mt-8 flex items-baseline gap-3">
                      <span className="text-[44px] font-medium tracking-[-0.03em] text-[#34D399] tabular-nums">
                        <CountUp
                          value={chapter.stat.value}
                          decimals={chapter.stat.value % 1 ? 1 : 0}
                          suffix={chapter.stat.suffix}
                          duration={1}
                        />
                      </span>
                      <span className="text-[12px] text-[#6E7480]">{chapter.stat.label}</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="col-span-7">
              <Chart line={line} activeIndex={active} />
            </div>
          </div>
          <p className="mt-6 text-[10.5px] text-[#4F5560]">
            An illustrative journey. Figures are examples, not promised outcomes.
          </p>
        </div>
      </div>
    </section>
  );
};

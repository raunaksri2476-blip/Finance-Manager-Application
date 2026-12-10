import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useReducedMotion
} from 'framer-motion';

interface CountUpProps {
  target: number;
  suffix?: string;
  durationMs?: number;
}

const IllustrativeCounter: React.FC<CountUpProps> = ({
  target,
  suffix = '',
  durationMs = 950
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!isInView) return;
    if (prefersReducedMotion) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target, durationMs, prefersReducedMotion]);

  return (
    <span ref={ref} className="font-financial tabular-nums">
      {value}
      {suffix}
    </span>
  );
};

const MILESTONES = [
  { x: 40, y: 158, label: 'Month 1', caption: 'Accounts unified', threshold: [0.18, 0.3] as [number, number] },
  { x: 175, y: 126, label: 'Month 3', caption: 'Budgets calibrated', threshold: [0.34, 0.48] as [number, number] },
  { x: 325, y: 84, label: 'Month 6', caption: 'Savings consistent', threshold: [0.52, 0.66] as [number, number] },
  { x: 480, y: 36, label: 'Month 12', caption: 'Clear trajectory', threshold: [0.7, 0.84] as [number, number] }
];

/**
 * Scroll-triggered financial storytelling section.
 * Draws a wealth trajectory graph progressively with scroll, reveals milestone
 * data points in sequence, and counts up clearly labelled illustrative metrics.
 */
export const FinancialStorySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.78', 'center 0.42']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001
  });

  const pathLength = useTransform(smoothProgress, [0.05, 0.85], [0, 1]);
  const areaOpacity = useTransform(smoothProgress, [0.35, 0.85], [0, 1]);

  const pt0Opacity = useTransform(smoothProgress, MILESTONES[0].threshold, [0, 1]);
  const pt1Opacity = useTransform(smoothProgress, MILESTONES[1].threshold, [0, 1]);
  const pt2Opacity = useTransform(smoothProgress, MILESTONES[2].threshold, [0, 1]);
  const pt3Opacity = useTransform(smoothProgress, MILESTONES[3].threshold, [0, 1]);
  const ptOpacities = [pt0Opacity, pt1Opacity, pt2Opacity, pt3Opacity];

  return (
    <section
      ref={sectionRef}
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-[#07080B] border-t border-[#161922]"
      aria-label="Financial clarity visualization"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left: Editorial copy + clearly labelled illustrative counters */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
              Financial Clarity
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7] leading-[1.12]">
              Watch scattered cashflow become a clear trajectory.
            </h2>
            <p className="text-sm text-[#8E95A2] leading-relaxed">
              When accounts, daily expenses, and monthly category limits stay in sync, patterns
              emerge naturally across months without spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            {[
              { target: 34, suffix: '%', label: 'Savings Rate', accent: 'text-[#34D399]' },
              { target: 5, suffix: '', label: 'Accounts Synced', accent: 'text-[#A8A3C9]' },
              { target: 92, suffix: '%', label: 'Budget On-Track', accent: 'text-[#F4F5F7]' }
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-[#0B0D11] border border-[#1E212B] rounded-xl p-3.5 space-y-1"
              >
                <div className={`text-2xl sm:text-[26px] font-medium tracking-tight ${stat.accent}`}>
                  <IllustrativeCounter target={stat.target} suffix={stat.suffix} />
                </div>
                <div className="text-[11px] text-[#8E95A2] leading-tight">{stat.label}</div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#646A76]">
            Illustrative model values for product demonstration only — not real customer results.
          </p>
        </div>

        {/* Right: Scroll-drawn SVG Trajectory Visualisation */}
        <div className="lg:col-span-7">
          <div className="bg-[#0B0D11] border border-[#1E212B] rounded-2xl p-6 sm:p-7 space-y-5 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[10.5px] uppercase tracking-[0.12em] text-[#6E7480]">
                  Illustrative Trajectory
                </div>
                <div className="text-sm font-medium text-[#F4F5F7] mt-0.5">
                  12-Month Net Savings Progression
                </div>
              </div>
              <span className="text-[10.5px] px-2.5 py-1 rounded-md bg-[#13161E] border border-[#232734] text-[#8E95A2]">
                Sample Model · INR
              </span>
            </div>

            <svg
              viewBox="0 0 520 205"
              className="w-full h-52 sm:h-60 overflow-visible"
              role="img"
              aria-label="Illustrative 12-month financial trajectory graph"
            >
              <defs>
                <linearGradient id="storyAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B85B8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#8B85B8" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="storyLineStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#64748B" />
                  <stop offset="50%" stopColor="#A8A3C9" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>

              {/* Subtle Horizontal Grid */}
              {[40, 85, 130, 175].map((y) => (
                <line
                  key={y}
                  x1="20"
                  y1={y}
                  x2="500"
                  y2={y}
                  stroke="#171A22"
                  strokeDasharray="3 4"
                />
              ))}

              {/* Area Fill */}
              <motion.path
                d="M40 158 C95 148, 125 138, 175 126 C235 112, 270 100, 325 84 C385 66, 430 50, 480 36 L480 175 L40 175 Z"
                fill="url(#storyAreaFill)"
                style={prefersReducedMotion ? undefined : { opacity: areaOpacity }}
              />

              {/* Scroll-Drawn Main Curve */}
              <motion.path
                d="M40 158 C95 148, 125 138, 175 126 C235 112, 270 100, 325 84 C385 66, 430 50, 480 36"
                fill="none"
                stroke="url(#storyLineStroke)"
                strokeWidth="2.4"
                strokeLinecap="round"
                style={prefersReducedMotion ? undefined : { pathLength }}
              />

              {/* Sequential Milestone Points & Labels */}
              {MILESTONES.map((pt, idx) => (
                <motion.g
                  key={pt.label}
                  style={prefersReducedMotion ? undefined : { opacity: ptOpacities[idx] }}
                >
                  <line
                    x1={pt.x}
                    y1={pt.y + 6}
                    x2={pt.x}
                    y2="175"
                    stroke="#242836"
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    fill="#0B0D11"
                    stroke={idx === 3 ? '#34D399' : '#A8A3C9'}
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y="194"
                    textAnchor="middle"
                    fill="#8E95A2"
                    fontSize="10"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {pt.label}
                  </text>
                  <text
                    x={idx === 3 ? pt.x - 10 : idx === 0 ? pt.x + 12 : pt.x}
                    y={pt.y - 12}
                    textAnchor={idx === 3 ? 'end' : idx === 0 ? 'start' : 'middle'}
                    fill="#D1D5DB"
                    fontSize="10.5"
                    fontWeight="500"
                  >
                    {pt.caption}
                  </text>
                </motion.g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from 'framer-motion';
import { ArrowRight, LineChart, PieChart, PiggyBank, ShieldCheck, Target, Wallet } from 'lucide-react';
import { VynqroLogoMark } from '../Layout/Sidebar';
import { EASE_OUT, fadeUp, useSmoothProgress } from './motion';
import { RevealHeading } from './primitives';

/* ───────────────────────── Core composition ─────────────────────────
 * A VYNQRO "core" in the centre, wired to the instruments it unifies.
 * Light pulses travel along the traces.
 */

const VB_W = 1200;
const VB_H = 330;
const CORE = { x: 600, y: 190 };

const NODES = [
  { id: 'accounts', icon: Wallet, label: 'Accounts', x: 170, y: 86, path: 'M552,170 H430 V86 H206' },
  { id: 'savings', icon: PiggyBank, label: 'Savings', x: 96, y: 250, path: 'M552,206 H380 V250 H132' },
  { id: 'goals', icon: Target, label: 'Goals', x: 330, y: 300, path: 'M574,238 V300 H366' },
  { id: 'budgets', icon: PieChart, label: 'Budgets', x: 1030, y: 86, path: 'M648,170 H770 V86 H994' },
  { id: 'analytics', icon: LineChart, label: 'Analytics', x: 1104, y: 250, path: 'M648,206 H820 V250 H1068' },
  { id: 'security', icon: ShieldCheck, label: 'Private', x: 870, y: 300, path: 'M626,238 V300 H834' }
];

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

const CoreComposition: React.FC<{ play: boolean; active: boolean; reduced: boolean | null }> = ({
  play,
  active,
  reduced
}) => (
  <div className="relative w-full" style={{ aspectRatio: `${VB_W} / ${VB_H}` }} aria-hidden="true">
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 w-full h-full overflow-visible" fill="none">
      <defs>
        <linearGradient id="vq-trace" x1="0" x2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.05)" />
          <stop offset="50%" stopColor="rgba(203,199,232,0.2)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
        </linearGradient>
        <radialGradient id="vq-core-glow">
          <stop offset="0%" stopColor="rgba(139,127,240,0.55)" />
          <stop offset="100%" stopColor="rgba(139,127,240,0)" />
        </radialGradient>
      </defs>
      <motion.circle
        cx={CORE.x}
        cy={CORE.y}
        r="150"
        fill="url(#vq-core-glow)"
        initial={reduced ? false : { opacity: 0 }}
        animate={play ? { opacity: 0.55 } : undefined}
        transition={{ duration: 1.6, delay: reduced ? 0 : 0.8 }}
      />
      {NODES.map((n, i) => (
        <g key={n.id}>
          <motion.path
            d={n.path}
            stroke="url(#vq-trace)"
            strokeWidth="1.2"
            initial={reduced ? false : { pathLength: 0, opacity: 0 }}
            animate={play ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: reduced ? 0 : 1.4, delay: reduced ? 0 : 0.9 + i * 0.08, ease: EASE_OUT }}
          />
          {!reduced && play && active && (
            <motion.path
              d={n.path}
              pathLength={1}
              stroke="#D9D5FF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="0.06 1"
              initial={{ strokeDashoffset: 0.06 }}
              animate={{ strokeDashoffset: -1 }}
              transition={{ duration: 2.8, delay: 2 + i * 0.45, ease: [0.45, 0, 0.55, 1] }}
            />
          )}
        </g>
      ))}
    </svg>

    {NODES.map((n, i) => {
      const Icon = n.icon;
      return (
        <div
          key={n.id}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: pct(n.x, VB_W), top: pct(n.y, VB_H) }}
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 0px, 0) scale(0.7)' }}
            animate={play ? { opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' } : undefined}
            transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 1.2 + i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center gap-2 rounded-xl sm:rounded-2xl bg-[#0E1016] border border-white/[0.08] p-1 sm:pl-2 sm:pr-3 sm:py-2 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.9)]"
          >
            <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/[0.04] border border-white/[0.07] flex items-center justify-center">
              <Icon className="w-3 h-3 sm:w-4 sm:h-4 text-[#CBC7E8]" strokeWidth={1.7} />
            </span>
            <span className="hidden md:inline text-[12px] text-[#A1A7B3] vq-body">{n.label}</span>
          </motion.div>
        </div>
      );
    })}

    <div
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: pct(CORE.x, VB_W), top: pct(CORE.y, VB_H) }}
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 0px, 0) scale(0.8)' }}
        animate={play ? { opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' } : undefined}
        transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[52px] h-[52px] sm:w-[96px] sm:h-[96px] rounded-[16px] sm:rounded-[26px] bg-gradient-to-b from-[#1A1C26] to-[#0D0E13] border border-white/[0.1] flex items-center justify-center shadow-[0_0_0_6px_rgba(255,255,255,0.02),0_0_60px_-6px_rgba(139,127,240,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]"
      >
        <VynqroLogoMark className="w-6 h-6 sm:w-10 sm:h-10" />
        {[-1, 0, 1].map((k) => (
          <React.Fragment key={k}>
            <span className="absolute -top-[7px] w-px h-[6px] bg-white/20" style={{ left: `calc(50% + ${k * 14}px)` }} />
            <span className="absolute -bottom-[7px] w-px h-[6px] bg-white/20" style={{ left: `calc(50% + ${k * 14}px)` }} />
          </React.Fragment>
        ))}
      </motion.div>
    </div>
  </div>
);

/* ───────────────────────── Hero ───────────────────────── */

// Static after its entrance: a scroll-linked, rotated, glowing layer this large cost frames on every scroll step.
const Beam: React.FC<{ reduced: boolean | null; play: boolean }> = ({ reduced, play }) => (
  <div
    className="absolute -top-[30%] right-[-30%] sm:right-[-18%] w-[110vw] sm:w-[75vw] max-w-[1150px] aspect-square pointer-events-none"
    aria-hidden="true"
  >
    <motion.div
      className="absolute inset-0"
      initial={reduced ? false : { opacity: 0, transform: 'translate3d(140px, -140px, 0)' }}
      animate={play ? { opacity: 1, transform: 'translate3d(0px, 0px, 0)' } : undefined}
      transition={{ duration: reduced ? 0 : 2.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 34% 10% at 50% 50%, rgba(168,155,255,0.34) 0%, rgba(120,112,181,0.12) 45%, rgba(6,7,9,0) 75%)',
          transform: 'rotate(-36deg)'
        }}
      />
      <div
        className="absolute left-[20%] right-[12%] top-1/2 h-[2px] rounded-full"
        style={{
          background: 'linear-gradient(90deg, rgba(203,199,232,0) 0%, rgba(230,226,255,0.95) 60%, rgba(255,255,255,0) 100%)',
          transform: 'rotate(-36deg)'
        }}
      />
      <div
        className="absolute left-[24%] right-[10%] top-1/2 h-[18px] -mt-[8px]"
        style={{
          background: 'radial-gradient(ellipse 50% 50% at 62% 50%, rgba(168,155,255,0.42) 0%, rgba(168,155,255,0) 100%)',
          transform: 'rotate(-36deg)'
        }}
      />
    </motion.div>
  </div>
);

interface CinematicHeroProps {
  onBookDemo: () => void;
  /** Hold the entrance (e.g. until the intro curtain lifts). */
  ready?: boolean;
  /** Section that scrolls up over the pinned hero. */
  children?: React.ReactNode;
}

export const CinematicHero: React.FC<CinematicHeroProps> = ({ onBookDemo, ready = true, children }) => {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const inView = useInView(heroRef, { amount: 0.2 });

  // Progress while the next section slides over the pinned hero.
  const { scrollYProgress: raw } = useScroll({ target: wrapRef, offset: ['start start', 'end end'] });
  const p = useSmoothProgress(raw);
  const contentScale = useTransform(p, [0, 0.5], [1, 0.93]);
  const contentOpacity = useTransform(p, [0, 0.45, 0.7], [1, 0.2, 0]);
  const contentY = useTransform(p, [0, 0.5], [0, -30]);
  // Once the next chapter covers most of the hero, stop the circuit pulses.
  const [covered, setCovered] = useState(false);
  useMotionValueEvent(raw, 'change', (v) => {
    const next = v > 0.3;
    setCovered((prev) => (prev === next ? prev : next));
  });

  // Hold the entrance until fonts are ready (max 700 ms) so the headline never reflows mid-reveal.
  const [fontsReady, setFontsReady] = useState(Boolean(reduced));
  useEffect(() => {
    if (fontsReady) return;
    let done = false;
    const go = () => {
      if (!done) {
        done = true;
        setFontsReady(true);
      }
    };
    const t = window.setTimeout(go, 700);
    document.fonts?.ready.then(go).catch(go);
    return () => window.clearTimeout(t);
  }, [fontsReady]);

  const play = fontsReady && ready;
  const reveal = fadeUp(reduced, 14);
  const state = play ? 'visible' : 'hidden';

  return (
    <div ref={wrapRef} className="relative">
      <section
        ref={heroRef}
        id="home"
        className="sticky top-0 h-[100svh] min-h-[660px] overflow-hidden bg-[#060709]"
        aria-labelledby="vq-hero-title"
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 vq-grid opacity-40" />
          <div
            className="absolute inset-x-0 bottom-0 h-[60%]"
            style={{ background: 'radial-gradient(ellipse 50% 60% at 50% 100%, rgba(120,112,181,0.14) 0%, rgba(6,7,9,0) 70%)' }}
          />
        </div>
        <Beam reduced={reduced} play={play} />

        <motion.div
          className="relative z-10 h-full flex flex-col items-center justify-center px-4 sm:px-6 pt-20 pb-4 will-change-transform"
          style={reduced ? undefined : { scale: contentScale, opacity: contentOpacity, y: contentY }}
        >
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            <motion.div initial="hidden" animate={state} custom={0.15} variants={reveal}>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] pl-1.5 pr-3.5 py-1 text-[12px] text-[#A1A7B3] vq-body">
                <span className="rounded-full bg-[#8B7FF0]/20 border border-[#8B7FF0]/30 px-2 py-0.5 text-[10.5px] font-medium text-[#D9D5FF]">
                  VYNQRO
                </span>
                Personal wealth management
              </span>
            </motion.div>

            <RevealHeading
              id="vq-hero-title"
              as="h1"
              immediate
              play={play}
              delay={0.3}
              gap={0.09}
              text={'Your wealth,\nin perfect *focus.*'}
              className="mt-7 vq-display text-[clamp(38px,10.5vw,52px)] sm:text-[64px] lg:text-[78px] leading-[1.05] text-[#F4F5F7]"
            />

            <motion.p
              initial="hidden"
              animate={state}
              custom={0.85}
              variants={reveal}
              className="mt-6 max-w-[520px] vq-body text-[15px] sm:text-[17px] leading-[1.65] text-[#8E95A2]"
            >
              Accounts, spending, budgets and savings goals in one calm, private workspace, so every
              financial decision starts from clarity.
            </motion.p>

            <motion.div
              initial="hidden"
              animate={state}
              custom={1}
              variants={reveal}
              className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto"
            >
              <Link
                to="/signup"
                className="vq-press vq-btn-primary group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[14px] font-medium"
              >
                Get started free
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                onClick={onBookDemo}
                className="vq-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[14px] font-medium text-[#E5E7EB] border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] hover:text-white"
              >
                Book a Demo
              </button>
            </motion.div>
          </div>

          <div className="relative w-full max-w-[1100px] mt-8 sm:mt-10 px-1 sm:px-6">
            <CoreComposition play={play} active={inView} reduced={reduced} />
          </div>
        </motion.div>
      </section>

      {children}
    </div>
  );
};

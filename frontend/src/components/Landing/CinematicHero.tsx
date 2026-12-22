import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue
} from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { EASE_OUT, fadeUp, useSmoothProgress } from './motion';
import { RevealHeading } from './primitives';
import {
  BudgetRingFragment,
  GoalFragment,
  NetWorthChip,
  SavingsFragment,
  TransactionFragment
} from './ProductFragments';

interface CinematicHeroProps {
  onBookDemo: () => void;
}

/** One floating fragment with scroll depth, pointer depth and an idle bob. */
const Floater: React.FC<{
  children: React.ReactNode;
  className: string;
  depth: number;
  delay: number;
  bob?: number;
  scroll: MotionValue<number>;
  px: MotionValue<number>;
  py: MotionValue<number>;
  reduced: boolean | null;
  active: boolean;
  play: boolean;
}> = ({ children, className, depth, delay, bob = 8, scroll, px, py, reduced, active, play }) => {
  const sy = useTransform(scroll, [0, 1], [0, -140 * depth]);
  const mx = useTransform(px, (v) => v * 18 * depth);
  const my = useTransform(py, (v) => v * 14 * depth);
  const y = useTransform([sy, my], ([a, b]: number[]) => a + b);

  return (
    <motion.div
      className={`absolute ${className}`}
      style={reduced ? undefined : { x: mx, y }}
      aria-hidden="true"
    >
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 48 }}
        animate={play ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: reduced ? 0 : 1.6, delay: reduced ? 0 : delay, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          animate={reduced || !active ? { y: 0 } : { y: [0, -bob, 0] }}
          transition={
            reduced || !active
              ? { duration: 0.6, ease: 'easeOut' }
              : { duration: 7 + depth * 2, repeat: Infinity, ease: 'easeInOut', delay: delay + 1.2 }
          }
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const CinematicHero: React.FC<CinematicHeroProps> = ({ onBookDemo }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress: rawProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scrollYProgress = useSmoothProgress(rawProgress);
  const heroInView = useInView(ref, { amount: 0.15 });

  // Hold the entrance until web fonts are ready (max 700 ms) so the headline never reflows mid-animation.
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

  const contentY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const horizonY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  // Pointer parallax (desktop, fine pointers only)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 60, damping: 18, mass: 0.6 });
  const py = useSpring(rawY, { stiffness: 60, damping: 18, mass: 0.6 });

  useEffect(() => {
    if (reduced || !heroInView) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced, heroInView, rawX, rawY]);

  const reveal = fadeUp(reduced, 16);

  return (
    <section
      ref={ref}
      id="home"
      className="relative min-h-[100svh] flex flex-col items-center justify-center overflow-hidden px-4 sm:px-6 pt-28 pb-20 sm:pt-32"
      aria-labelledby="vq-hero-title"
    >
      {/* ── Background layers ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute inset-0 vq-grid opacity-70" />
        {/* top light beam */}
        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduced ? 0 : 2.2, ease: EASE_OUT }}
          className="absolute left-1/2 -translate-x-1/2 -top-40 w-[1100px] max-w-[160vw] h-[720px]"
          style={{
            background:
              'radial-gradient(ellipse 38% 55% at 50% 0%, rgba(168,163,201,0.22) 0%, rgba(120,112,181,0.08) 45%, rgba(6,7,9,0) 75%)'
          }}
        />
        {/* violet horizon */}
        <div className="absolute left-1/2 -translate-x-1/2 top-[82%] sm:top-[80%] w-[260vw] sm:w-[170vw] max-w-[2600px] aspect-square">
          <motion.div
            style={reduced ? undefined : { y: horizonY }}
            className="w-full h-full will-change-transform"
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : 2.2, delay: reduced ? 0 : 0.2, ease: EASE_OUT }}
              className="w-full h-full rounded-full bg-[#060709]"
              style={{
                boxShadow:
                  '0 -1px 0 rgba(203,199,232,0.55), 0 -30px 90px -10px rgba(120,112,181,0.45), 0 -120px 220px -40px rgba(120,112,181,0.25), inset 0 2px 30px rgba(168,163,201,0.18)'
              }}
            />
          </motion.div>
        </div>
        {/* bottom fade into page */}
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#060709]" />
      </div>

      {/* ── Floating product fragments (desktop) ── */}
      <div className="absolute inset-0 hidden xl:block pointer-events-none">
        <div className="relative max-w-[1500px] h-full mx-auto scale-[0.88] 2xl:scale-100 origin-center">
          <Floater className="left-[1%] top-[18%]" depth={1} delay={0.75} scroll={scrollYProgress} px={px} py={py} reduced={reduced} active={heroInView} play={fontsReady}>
            <SavingsFragment className="-rotate-[4deg]" />
          </Floater>
          <Floater className="left-[3%] bottom-[12%]" depth={0.6} delay={0.95} bob={6} scroll={scrollYProgress} px={px} py={py} reduced={reduced} active={heroInView} play={fontsReady}>
            <GoalFragment className="rotate-[3deg]" />
          </Floater>
          <Floater className="right-[1%] top-[17%]" depth={0.8} delay={0.85} scroll={scrollYProgress} px={px} py={py} reduced={reduced} active={heroInView} play={fontsReady}>
            <BudgetRingFragment className="rotate-[4deg]" />
          </Floater>
          <Floater className="right-[3%] bottom-[13%]" depth={1.2} delay={1.05} bob={10} scroll={scrollYProgress} px={px} py={py} reduced={reduced} active={heroInView} play={fontsReady}>
            <TransactionFragment className="-rotate-[2deg]" />
          </Floater>
        </div>
      </div>

      {/* ── Copy ── */}
      <motion.div
        style={reduced ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative z-10 will-change-[transform,opacity] max-w-4xl mx-auto text-center flex flex-col items-center"
      >
        <motion.div initial="hidden" animate={fontsReady ? 'visible' : 'hidden'} custom={0.1} variants={reveal}>
          <NetWorthChip />
        </motion.div>

        <RevealHeading
          id="vq-hero-title"
          as="h1"
          immediate
          play={fontsReady}
          delay={0.25}
          text={'Your wealth,\n*beautifully* in focus.'}
          className="mt-8 text-[clamp(34px,11vw,44px)] leading-[1.02] sm:text-7xl lg:text-[96px] font-medium tracking-[-0.045em] text-[#F4F5F7]"
        />

        <motion.p
          initial="hidden"
          animate={fontsReady ? 'visible' : 'hidden'}
          custom={0.85}
          variants={reveal}
          className="mt-7 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-[#9BA1AD]"
        >
          VYNQRO brings your accounts, spending, budgets and savings goals into one calm,
          private workspace, so every financial decision starts from clarity.
        </motion.p>

        <motion.div
          initial="hidden"
          animate={fontsReady ? 'visible' : 'hidden'}
          custom={1.0}
          variants={reveal}
          className="mt-9 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto"
        >
          <Link
            to="/signup"
            className="vq-press group relative w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#F4F5F7] text-[#0A0B0F] text-[14px] font-medium hover:bg-white hover:shadow-[0_22px_60px_-12px_rgba(203,199,232,0.7)] shadow-[0_18px_50px_-14px_rgba(203,199,232,0.55)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CBC7E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060709]"
          >
            Get started free
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <button
            type="button"
            onClick={onBookDemo}
            className="vq-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl vq-glass text-[#E5E7EB] text-[14px] font-medium hover:text-white hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
          >
            Book a Demo
          </button>
        </motion.div>

        <motion.div
          initial="hidden"
          animate={fontsReady ? 'visible' : 'hidden'}
          custom={1.15}
          variants={reveal}
          className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[12px] text-[#6E7480]"
        >
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8B85B8]" />
            Private by design
          </span>
          <span className="hidden sm:inline h-3 w-px bg-white/10" aria-hidden="true" />
          <span>Free for personal use</span>
          <span className="hidden sm:inline h-3 w-px bg-white/10" aria-hidden="true" />
          <span>Built for INR ₹</span>
        </motion.div>

        {/* Mobile / tablet fragments */}
        <motion.div
          initial="hidden"
          animate={fontsReady ? 'visible' : 'hidden'}
          custom={1.3}
          variants={reveal}
          className="xl:hidden mt-14 relative w-full max-w-md h-[200px] sm:h-[210px]"
          aria-hidden="true"
        >
          <SavingsFragment className="absolute left-0 top-0 -rotate-[4deg] scale-[0.92] sm:scale-100 origin-top-left" />
          <BudgetRingFragment className="absolute right-0 top-10 rotate-[4deg] scale-[0.92] sm:scale-100 origin-top-right" />
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduced ? 0 : 1.8, duration: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-[#5F6672]"
        aria-hidden="true"
      >
        Scroll
        <span className="relative h-10 w-px bg-white/10 overflow-hidden">
          {!reduced && (
            <motion.span
              className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent to-[#CBC7E8]"
              animate={{ y: [-16, 40] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </span>
      </motion.div>
    </section>
  );
};

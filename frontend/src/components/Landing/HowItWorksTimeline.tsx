import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
  useReducedMotion
} from 'framer-motion';

const STEPS = [
  {
    num: '01',
    title: 'Create your account.',
    description:
      'Sign up in moments and move through the guided setup wizard to configure your profile and default currency.'
  },
  {
    num: '02',
    title: 'Organise your finances.',
    description:
      'Add your bank, savings, cash, credit, or investment accounts, set monthly category budgets, and define savings goals.'
  },
  {
    num: '03',
    title: 'Understand your wealth.',
    description:
      'Track transactions with automatic balance updates, inspect net worth trends across timeframes, and review reports.'
  }
];

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Scroll-animated 3-step timeline where a connecting line fills progressively
 * and each step highlights sequentially as the visitor scrolls through.
 */
export const HowItWorksTimeline: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeStep, setActiveStep] = useState(prefersReducedMotion ? 2 : 0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.78', 'center 0.44']
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (prefersReducedMotion) return;
    const next = latest < 0.32 ? 0 : latest < 0.68 ? 1 : 2;
    setActiveStep((prev) => (prev === next ? prev : next));
  });

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-[#08090D] border-t border-[#161922] scroll-mt-16"
      aria-label="How VYNQRO works"
    >
      <div className="max-w-6xl mx-auto space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-xl space-y-3">
            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
              How It Works
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
              From scattered accounts to structured clarity.
            </h2>
          </div>
          <p className="text-sm text-[#8E95A2] max-w-sm leading-relaxed">
            Three deliberate steps to build your personal wealth workspace and stay on top of every
            rupee.
          </p>
        </div>

        {/* Desktop Connecting Timeline Track */}
        <div className="relative">
          <div
            className="hidden md:block relative h-[2px] mb-6 rounded-full bg-[#1B1E28] overflow-hidden"
            aria-hidden="true"
          >
            <motion.div
              className="absolute inset-0 origin-left bg-gradient-to-r from-[#5D568E] via-[#A8A3C9] to-[#F4F5F7] will-change-transform"
              style={{ scaleX: prefersReducedMotion ? 1 : smoothProgress }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {STEPS.map((step, idx) => {
              const isReached = prefersReducedMotion || activeStep >= idx;
              const isCurrent = !prefersReducedMotion && activeStep === idx;

              return (
                <motion.div
                  key={step.num}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.45,
                    delay: prefersReducedMotion ? 0 : idx * 0.08,
                    ease: EASE_OUT
                  }}
                  className={`relative rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-8 border transition-colors duration-300 ${
                    isCurrent
                      ? 'bg-[#0E1017] border-[#4A4574]'
                      : isReached
                      ? 'bg-[#0B0D11] border-[#292D3C]'
                      : 'bg-[#090A0E] border-[#1A1D26]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[13px] font-mono font-medium px-2.5 py-1 rounded-lg border transition-colors duration-300 ${
                        isReached
                          ? 'text-[#E5E7EB] bg-[#181B27] border-[#5D568E]/60'
                          : 'text-[#646A76] bg-[#11131A] border-[#1E212B]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                        isCurrent
                          ? 'bg-[#A8A3C9]'
                          : isReached
                          ? 'bg-[#34D399]'
                          : 'bg-[#232734]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <h3
                      className={`text-[18px] font-medium tracking-[-0.015em] transition-colors duration-300 ${
                        isReached ? 'text-[#F4F5F7]' : 'text-[#8E95A2]'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p className="text-[13.5px] text-[#8E95A2] leading-relaxed">
                      {step.description}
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

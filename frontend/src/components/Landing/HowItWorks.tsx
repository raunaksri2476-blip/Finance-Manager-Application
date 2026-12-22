import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, UserPlus, FolderKanban } from 'lucide-react';
import { EASE_OUT, useSmoothProgress } from './motion';
import { Reveal, RevealHeading } from './primitives';

const STEPS = [
  {
    icon: UserPlus,
    title: 'Create your account',
    body: 'Sign up in moments, then a guided setup configures your profile and default currency.'
  },
  {
    icon: FolderKanban,
    title: 'Organise your finances',
    body: 'Add savings, checking, cash, credit and investment accounts. Set category budgets and savings goals.'
  },
  {
    icon: Sparkles,
    title: 'Understand your wealth',
    body: 'Record transactions, watch balances update instantly and follow your net worth across timeframes.'
  }
];

/**
 * Light chapter. A dark card grows from an inset tile to nearly full width as
 * it scrolls into place, with a violet dome of light rising inside it. The
 * three steps sit in the card and a progress line fills between them.
 */
export const HowItWorks: React.FC = () => {
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);

  const { scrollYProgress: rawCard } = useScroll({ target: cardRef, offset: ['start end', 'start 0.25'] });
  const cp = useSmoothProgress(rawCard);
  const cardScale = useTransform(cp, [0, 1], [0.86, 1]);
  const domeY = useTransform(cp, [0, 1], ['45%', '0%']);
  const domeOpacity = useTransform(cp, [0.2, 1], [0, 1]);

  const { scrollYProgress: rawSteps } = useScroll({ target: stepsRef, offset: ['start 0.8', 'end 0.55'] });
  const fill = useSmoothProgress(rawSteps);

  return (
    <div id="how-it-works" className="scroll-mt-20 px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16 sm:pb-24">
      <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
        <Reveal className="text-[12px] uppercase tracking-[0.22em] text-[#6B6890]">How it works</Reveal>
        <RevealHeading
          id="vq-how-title"
          tone="light"
          text={'From sign-up to *clarity*\nin three steps.'}
          className="vq-display mt-5 text-[34px] leading-[1.08] sm:text-[48px] lg:text-[56px] text-[#0B0C10]"
        />
        <Reveal delay={0.2} as="p" className="mt-6 text-[15px] sm:text-[16px] leading-relaxed text-[#5D6372] max-w-lg">
          No spreadsheets to build and nothing to configure twice. You are set up in minutes.
        </Reveal>
      </div>

      <div ref={cardRef} className="mt-14 sm:mt-20 max-w-7xl mx-auto">
        <motion.div
          className="relative rounded-[28px] sm:rounded-[40px] bg-[#07070B] overflow-hidden origin-top will-change-transform shadow-[0_30px_60px_-30px_rgba(36,30,90,0.5)]"
          style={reduced ? undefined : { scale: cardScale }}
        >
          {/* dome of light */}
          <motion.div
            className="absolute left-1/2 bottom-0 w-[160%] sm:w-[120%] aspect-[2/1] -translate-x-1/2 pointer-events-none"
            aria-hidden="true"
            style={reduced ? undefined : { y: domeY, opacity: domeOpacity }}
          >
            <div
              className="absolute inset-0 rounded-t-full"
              style={{
                background:
                  'radial-gradient(ellipse 50% 100% at 50% 100%, rgba(139,127,240,0.55) 0%, rgba(115,102,227,0.22) 38%, rgba(7,7,11,0) 70%)',
                boxShadow: 'inset 0 1px 0 rgba(203,199,232,0.45)'
              }}
            />
          </motion.div>
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" aria-hidden="true" />

          <ol ref={stepsRef} className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6 px-6 sm:px-12 py-14 sm:py-20 lg:py-28">
            {/* progress line (desktop) */}
            <div className="hidden md:block absolute left-[calc(16.66%+8px)] right-[calc(16.66%+8px)] top-[calc(5rem+28px)] lg:top-[calc(7rem+28px)] h-px bg-white/[0.08]" aria-hidden="true">
              <motion.div
                className="h-full bg-gradient-to-r from-[#7366E3] via-[#CBC7E8] to-[#34D399] origin-left"
                style={reduced ? { scaleX: 1 } : { scaleX: fill }}
              />
            </div>
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.li
                  key={s.title}
                  initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 28px, 0)' }}
                  whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.15 * i, ease: EASE_OUT }}
                  className="relative flex md:flex-col md:items-center md:text-center gap-5 md:gap-0"
                >
                  <div className="relative z-10 w-14 h-14 flex-shrink-0 rounded-2xl bg-[#12121A] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#E4E2F4]" strokeWidth={1.6} />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#7366E3] text-[10px] text-white flex items-center justify-center tabular-nums">
                      {i + 1}
                    </span>
                  </div>
                  <div className="md:mt-8">
                    <h3 className="vq-display text-[20px] text-[#F4F5F7]">{s.title}</h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#9BA1AD] md:max-w-[280px] md:mx-auto">{s.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </motion.div>
      </div>
    </div>
  );
};

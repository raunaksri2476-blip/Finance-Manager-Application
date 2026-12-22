import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, UserPlus, FolderKanban } from 'lucide-react';
import { EASE_OUT, useSmoothProgress } from './motion';
import { Eyebrow, RevealHeading } from './primitives';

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

export const HowItWorks: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.55'] });
  const scrollYProgress = useSmoothProgress(raw);
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="how-it-works"
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-[#08090D] to-transparent scroll-mt-20"
      aria-labelledby="vq-how-title"
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto flex flex-col items-center">
          <Eyebrow>How it works</Eyebrow>
          <RevealHeading
            id="vq-how-title"
            text={'From sign-up to *clarity*\nin three steps.'}
            className="mt-5 text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] font-medium tracking-[-0.04em] text-[#F4F5F7]"
          />
        </div>

        <div ref={ref} className="relative mt-16 sm:mt-24">
          {/* connecting line (desktop horizontal) */}
          <div className="hidden md:block absolute left-[16.66%] right-[16.66%] top-7 h-px bg-white/[0.07]" aria-hidden="true">
            <motion.div
              className="h-full bg-gradient-to-r from-[#7870B5] via-[#CBC7E8] to-[#34D399] origin-left"
              style={reduced ? { scaleX: 1 } : { scaleX: fill }}
            />
          </div>
          {/* connecting line (mobile vertical) */}
          <div className="md:hidden absolute left-7 top-7 bottom-7 w-px bg-white/[0.07]" aria-hidden="true">
            <motion.div
              className="w-full h-full bg-gradient-to-b from-[#7870B5] via-[#CBC7E8] to-[#34D399] origin-top"
              style={reduced ? { scaleY: 1 } : { scaleY: fill }}
            />
          </div>

          <ol className="relative grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.li
                  key={s.title}
                  initial={reduced ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.15 * i, ease: EASE_OUT }}
                  className="relative flex md:flex-col md:items-center md:text-center gap-5 md:gap-0"
                >
                  <div className="relative z-10 w-14 h-14 flex-shrink-0 rounded-2xl vq-glass-strong flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#E4E2F4]" strokeWidth={1.6} />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#060709] border border-white/10 text-[10px] text-[#A8A3C9] flex items-center justify-center tabular-nums">
                      {i + 1}
                    </span>
                  </div>
                  <div className="md:mt-7">
                    <h3 className="text-[19px] font-medium tracking-[-0.02em] text-[#F4F5F7]">{s.title}</h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#8E95A2] md:max-w-[280px] md:mx-auto">{s.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};

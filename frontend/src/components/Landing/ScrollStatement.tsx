import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Eyebrow } from './primitives';
import { useSmoothProgress } from './motion';

const STATEMENT =
  'Most money apps shout. VYNQRO listens. Every rupee *accounted* for, every budget in balance, every goal *in* *view*, quietly, beautifully, privately.';

const MARQUEE = [
  'Row-level data isolation',
  'Multi-account ledger',
  'Category budgets',
  'Savings milestones',
  'Net-worth trends',
  'Hashed credentials',
  'INR-first formatting',
  'Per-tab sessions'
];

const Word: React.FC<{
  word: string;
  accent: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}> = ({ word, accent, progress, range }) => {
  const opacity = useTransform(progress, range, [0.14, 1]);
  const y = useTransform(progress, range, [6, 0]);
  return (
    <span className="relative inline-block mr-[0.26em]">
      <motion.span
        style={{ opacity, y }}
        className={`inline-block ${accent ? 'vq-serif text-[#CBC7E8]' : ''}`}
      >
        {word}
      </motion.span>
    </span>
  );
};

/** Pinned manifesto sentence that lights up word by word as you scroll. */
export const ScrollStatement: React.FC = () => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const scrollYProgress = useSmoothProgress(raw);
  const words = STATEMENT.split(' ');
  const hairline = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <>
      {/* Trust marquee */}
      <div className="relative py-8" aria-label="Platform capabilities">
        <div className="absolute inset-x-0 top-0 h-px vq-hairline opacity-40" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 h-px vq-hairline opacity-40" aria-hidden="true" />
        <div className="vq-marquee-mask overflow-hidden">
          <ul className="vq-marquee flex w-max gap-12 whitespace-nowrap text-[12.5px] uppercase tracking-[0.22em] text-[#5F6672]">
            {[...MARQUEE, ...MARQUEE].map((item, i) => (
              <li key={i} className="flex items-center gap-12" aria-hidden={i >= MARQUEE.length}>
                <span>{item}</span>
                <span className="w-1 h-1 rounded-full bg-[#8B85B8]/60" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section
        ref={ref}
        className={`relative px-4 sm:px-6 ${reduced ? 'py-28 sm:py-36' : 'h-[220vh]'}`}
        aria-label="Our philosophy"
      >
        <div
          className={`${
            reduced ? '' : 'sticky top-0 h-[100svh]'
          } flex items-center justify-center max-w-5xl mx-auto`}
        >
          <div className="w-full">
            <Eyebrow className="mb-8">The VYNQRO philosophy</Eyebrow>
            <p className="text-[30px] leading-[1.18] sm:text-5xl lg:text-[64px] lg:leading-[1.08] font-medium tracking-[-0.035em] text-[#F4F5F7]">
              {reduced
                ? STATEMENT.replace(/\*/g, '')
                : words.map((raw, i) => {
                    const start = (i / words.length) * 0.8;
                    const end = start + 0.8 / words.length + 0.09;
                    return (
                      <Word
                        key={i}
                        word={raw.replace(/\*/g, '')}
                        accent={raw.startsWith('*')}
                        progress={scrollYProgress}
                        range={[start, end]}
                      />
                    );
                  })}
            </p>
            {!reduced && (
              <div className="mt-12 h-px w-full bg-white/[0.06] overflow-hidden" aria-hidden="true">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#7870B5] to-[#CBC7E8] origin-left"
                  style={{ scaleX: hairline }}
                />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

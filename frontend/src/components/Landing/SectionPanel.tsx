import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useSmoothProgress } from './motion';

/**
 * A full-width chapter that slides up over the previous one with a rounded
 * leading edge. Its background widens from a slightly inset card to full
 * bleed as it arrives, so dark and light chapters hand over seamlessly.
 * Only the background layer is scaled (composited), never the content.
 */
export const SectionPanel: React.FC<{
  tone: 'dark' | 'light';
  id?: string;
  className?: string;
  labelledBy?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  /** Overlap with the previous chapter, in px. */
  overlap?: boolean;
}> = ({ tone, id, className = '', labelledBy, ariaLabel, children, overlap = true }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const p = useSmoothProgress(raw);
  const scaleX = useTransform(p, [0, 1], [0.94, 1]);

  const bg = tone === 'dark' ? 'bg-[#060709]' : 'bg-[#F5F5F8]';

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      aria-label={ariaLabel}
      className={`relative z-20 ${overlap ? '-mt-10 sm:-mt-12' : ''} scroll-mt-20 ${
        tone === 'light' ? 'text-[#0B0C10]' : 'text-[#F4F5F7]'
      } ${className}`}
    >
      <motion.div
        className={`absolute inset-0 ${bg} rounded-t-[32px] sm:rounded-t-[48px] origin-top will-change-transform`}
        style={reduced ? undefined : { scaleX }}
        aria-hidden="true"
      >
        {tone === 'dark' && (
          <div className="absolute inset-x-0 top-0 h-px rounded-t-[inherit] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
        )}
      </motion.div>
      <div className="relative">{children}</div>
    </section>
  );
};

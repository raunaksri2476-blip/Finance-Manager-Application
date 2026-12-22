import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { EASE_OUT, fadeUp, stagger, VIEWPORT_ONCE, wordReveal } from './motion';

/** Small uppercase label that introduces a section. */
export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = ''
}) => (
  <div
    className={`inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.22em] text-[#A8A3C9] ${className}`}
  >
    <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#8B85B8]" aria-hidden="true" />
    {children}
  </div>
);

type HeadingTag = 'h1' | 'h2' | 'h3';

/**
 * Display heading revealed word by word: each word sharpens from a soft blur,
 * lifts slightly and brightens, left to right, when scrolled into view.
 * Wrap a word in `*asterisks*` to render it with the violet accent gradient.
 */
export const RevealHeading: React.FC<{
  text: string;
  as?: HeadingTag;
  className?: string;
  delay?: number;
  immediate?: boolean;
  /** With `immediate`, holds the animation until true (e.g. until fonts are ready). */
  play?: boolean;
  id?: string;
  /** Accent style for *words*: 'dark' sections use a light lavender gradient, 'light' a deep violet. */
  tone?: 'dark' | 'light';
  gap?: number;
}> = ({ text, as = 'h2', className = '', delay = 0, immediate = false, play = true, id, tone = 'dark', gap = 0.07 }) => {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  const lines = text.split('\n');

  return (
    <Tag
      id={id}
      className={className}
      initial="hidden"
      {...(immediate ? { animate: play ? 'visible' : 'hidden' } : { whileInView: 'visible', viewport: VIEWPORT_ONCE })}
      variants={stagger(reduced, gap, delay)}
      aria-label={text.replace(/\*/g, '').replace(/\n/g, ' ')}
    >
      {lines.map((line, li) => (
        <span key={li} className={`block ${immediate ? 'whitespace-nowrap' : ''}`} aria-hidden="true">
          {line.split(' ').map((raw, wi) => {
            const accent = /^\*[^*]+\*[.,!?;:]*$/.test(raw);
            const word = raw.replace(/\*/g, '');
            return (
              <motion.span
                key={`${li}-${wi}`}
                variants={wordReveal(reduced)}
                className={`inline-block mr-[0.24em] last:mr-0 ${
                  accent ? (tone === 'dark' ? 'vq-accent-dark' : 'vq-accent-light') : ''
                }`}
              >
                {word}
              </motion.span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
};

/** Generic fade-up wrapper triggered on scroll. */
export const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
  distance?: number;
  as?: 'div' | 'p' | 'li' | 'section';
}> = ({ children, delay = 0, className = '', distance = 18, as = 'div' }) => {
  const reduced = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      custom={delay}
      variants={fadeUp(reduced, distance)}
    >
      {children}
    </Comp>
  );
};

/**
 * Counts up to `value` once visible. Writes straight to the DOM through a
 * motion value, so counting never re-renders React. Indian-locale formatting.
 */
export const CountUp: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}> = ({ value, prefix = '', suffix = '', decimals = 0, duration = 1.6, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();

  const format = (n: number) =>
    `${prefix}${n.toLocaleString('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    })}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = format(value);
      return;
    }
    if (!inView) return;
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(v);
      }
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduced, value, duration, decimals, prefix, suffix]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(reduced ? value : 0)}
    </span>
  );
};

/** Translucent glass surface with hairline border and top highlight. */
export const Glass: React.FC<{
  children: React.ReactNode;
  className?: string;
  strong?: boolean;
}> = ({ children, className = '', strong = false }) => (
  <div className={`${strong ? 'vq-glass-strong' : 'vq-glass'} ${className}`}>{children}</div>
);

/** Thin animated progress bar used inside product fragments. */
export const ProgressBar: React.FC<{
  value: number;
  color?: string;
  className?: string;
  delay?: number;
}> = ({ value, color = '#8B85B8', className = '', delay = 0 }) => {
  const reduced = useReducedMotion();
  return (
    <div className={`h-1.5 rounded-full bg-white/[0.06] overflow-hidden ${className}`}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color, transformOrigin: 'left' }}
        initial={reduced ? { transform: `scaleX(${value / 100})` } : { transform: 'scaleX(0)' }}
        whileInView={{ transform: `scaleX(${value / 100})` }}
        viewport={{ once: true, amount: 0.6 }}
        transition={reduced ? { duration: 0 } : { duration: 1.2, delay, ease: EASE_OUT }}
      />
    </div>
  );
};

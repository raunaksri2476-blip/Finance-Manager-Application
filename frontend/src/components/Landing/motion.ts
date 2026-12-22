import type { Variants } from 'framer-motion';

/** Shared easing curve for the marketing landing page. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

/**
 * Fade-up reveal. `custom` is the delay in seconds.
 * When `reduced` is true the element renders in its final state immediately.
 */
export const fadeUp = (reduced: boolean | null, distance = 18): Variants => ({
  hidden: reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: distance },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: reduced ? { duration: 0 } : { duration: 0.75, delay, ease: EASE_OUT }
  })
});

/** Parent container that staggers its children. */
export const stagger = (reduced: boolean | null, gap = 0.08, delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: reduced ? {} : { staggerChildren: gap, delayChildren: delay }
  }
});

/** Masked line/word rise used for display typography. */
export const maskRise = (reduced: boolean | null): Variants => ({
  hidden: reduced ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 },
  visible: {
    y: '0%',
    opacity: 1,
    transition: reduced ? { duration: 0 } : { duration: 0.9, ease: EASE_OUT }
  }
});

export const VIEWPORT_ONCE = { once: true, amount: 0.25 } as const;

import { type MotionValue, type Variants } from 'framer-motion';

/** Shared easing curve for the marketing landing page. */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

/**
 * Fade-up reveal. `custom` is the delay in seconds.
 * When `reduced` is true the element renders in its final state immediately.
 */
export const fadeUp = (reduced: boolean | null, distance = 18): Variants => ({
  hidden: reduced ? { opacity: 1, transform: 'translateY(0px)' } : { opacity: 0, transform: `translateY(${distance}px)` },
  visible: (delay: number = 0) => ({
    opacity: 1,
    transform: 'translateY(0px)',
    transition: reduced ? { duration: 0 } : { duration: 0.9, delay, ease: EASE_OUT }
  })
});

/** Parent container that staggers its children. */
export const stagger = (reduced: boolean | null, gap = 0.08, delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: reduced ? {} : { staggerChildren: gap, delayChildren: delay }
  }
});

/**
 * Entrance variants animate the `transform` string and `opacity`, which Framer
 * Motion hands to the browser's compositor (WAAPI), so they stay smooth even
 * while the main thread is busy with scroll work.
 */
/** Word reveal used by display headings: slight lift and fade in, word by word. */
export const wordReveal = (reduced: boolean | null): Variants => ({
  hidden: reduced ? { opacity: 1, transform: 'translateY(0em)' } : { opacity: 0, transform: 'translateY(0.4em)' },
  visible: {
    opacity: 1,
    transform: 'translateY(0em)',
    transition: reduced ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
  }
});

/** Masked line/word rise used for display typography. */
export const maskRise = (reduced: boolean | null): Variants => ({
  hidden: reduced ? { y: '0%', opacity: 1 } : { y: '110%', opacity: 0 },
  visible: {
    y: '0%',
    opacity: 1,
    transition: reduced ? { duration: 0 } : { duration: 1, ease: EASE_OUT }
  }
});

/**
 * Reveals fire once, slightly after an element crosses into view,
 * so every section enters with the same rhythm.
 */
export const VIEWPORT_ONCE = { once: true, margin: '0px 0px -12% 0px' } as const;

/**
 * Scroll-linked values track the scroll position directly. An earlier spring
 * here added a small lag behind wheel and trackpad input, so it was removed.
 */
export const useSmoothProgress = (value: MotionValue<number>): MotionValue<number> => value;

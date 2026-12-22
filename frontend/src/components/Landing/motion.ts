import { useReducedMotion, useSpring, type MotionValue, type Variants } from 'framer-motion';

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

/** Word reveal used by display headings: blur → sharp, slight lift, fade in. */
export const wordReveal = (reduced: boolean | null): Variants => ({
  hidden: reduced ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: '0.32em', filter: 'blur(10px)' },
  visible: {
    opacity: 1,
    y: '0em',
    filter: 'blur(0px)',
    transition: reduced
      ? { duration: 0 }
      : { duration: 1.05, ease: [0.16, 1, 0.3, 1], filter: { duration: 0.8, ease: [0.25, 1, 0.5, 1] } }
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

/** Spring used to smooth scroll-linked values (removes wheel-step choppiness without lag). */
export const SCROLL_SPRING = { stiffness: 170, damping: 32, mass: 0.32, restDelta: 0.0005 } as const;

/**
 * Smooths a scroll progress value. Mouse wheels move in coarse steps;
 * a light, critically damped spring turns those steps into fluid motion
 * while still tracking the scroll position closely. Raw value under reduced motion.
 */
export const useSmoothProgress = (value: MotionValue<number>): MotionValue<number> => {
  const reduced = useReducedMotion();
  const smooth = useSpring(value, SCROLL_SPRING);
  return reduced ? value : smooth;
};

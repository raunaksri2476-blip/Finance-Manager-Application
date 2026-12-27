import type { Transition } from 'framer-motion';

/**
 * One motion vocabulary for the whole application: everything enters on the
 * landing page's easing curve, leaves faster than it came, and moves only
 * `transform` and `opacity`, which the browser animates off the main thread.
 */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const ENTER: Transition = { duration: 0.32, ease: EASE };
export const EXIT: Transition = { duration: 0.14, ease: 'easeIn' };
/** For indicators that glide between items. No bounce. */
export const GLIDE: Transition = { type: 'spring', stiffness: 520, damping: 44, mass: 0.8 };

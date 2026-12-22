import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { VynqroLogoMark } from '../Layout/Sidebar';

const SESSION_KEY = 'vq-intro-seen';
const LETTERS = 'VYNQRO'.split('');

/** Whether the cinematic intro should play (first landing visit per tab session, motion allowed). */
export const shouldPlayIntro = (): boolean => {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return false;
  }
};

/**
 * Brief brand intro: the mark settles, the wordmark resolves letter by letter,
 * then the curtain lifts to reveal the hero. Plays once per session, ~1.6 s.
 */
export const IntroLoader: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* storage unavailable: intro simply plays */
    }
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const t = window.setTimeout(() => setVisible(false), reduced ? 0 : 1350);
    return () => {
      window.clearTimeout(t);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [reduced]);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = '';
        onDone();
      }}
    >
      {visible && (
        <motion.div
          key="vq-intro"
          className="fixed inset-0 z-[80] bg-[#060709] flex items-center justify-center"
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.95, ease: [0.76, 0, 0.24, 1] } }}
          aria-hidden="true"
        >
          {/* violet rim revealed on the curtain's lower edge as it lifts */}
          <div
            className="absolute inset-x-0 bottom-0 h-40 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(6,7,9,0) 0%, rgba(120,112,181,0.18) 100%)' }}
          />
          <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#CBC7E8]/60 to-transparent" />

          <motion.div
            className="flex items-center gap-4"
            exit={{ opacity: 0, y: -24, transition: { duration: 0.5, ease: [0.4, 0, 1, 1] } }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.6, rotate: -18 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center"
            >
              <VynqroLogoMark className="w-8 h-8" />
            </motion.span>
            <span className="flex text-[34px] font-semibold tracking-[0.2em] text-[#F4F5F7] vq-display">
              {LETTERS.map((l, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, transform: 'translate3d(0px, 10px, 0)' }}
                  animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                  transition={{ duration: 0.7, delay: 0.25 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                >
                  {l}
                </motion.span>
              ))}
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

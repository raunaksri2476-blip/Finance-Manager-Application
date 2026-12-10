import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Info, X } from 'lucide-react';
import { DEMO_NOTICE_EVENT } from '../../context/DemoProviders';

/**
 * Persistent DEMO MODE indicator shown on every demo page, with a clear
 * "Create Your Account" CTA and a transient notice whenever a sandbox
 * change is made.
 */
export const DemoBanner: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      setNotice(message);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setNotice(null), 4200);
    };
    window.addEventListener(DEMO_NOTICE_EVENT, handler);
    return () => {
      window.removeEventListener(DEMO_NOTICE_EVENT, handler);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-3 sm:bottom-5 z-[60] px-3 flex flex-col items-center gap-2 pointer-events-none">
      <AnimatePresence>
        {notice && (
          <motion.div
            key={notice}
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto max-w-md w-full sm:w-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#11131A] border border-[#2A2E3B] shadow-2xl text-[12px] text-[#D1D5DB]"
          >
            <Info className="w-3.5 h-3.5 text-[#A8A3C9] mt-0.5 flex-shrink-0" />
            <span className="flex-1">{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notice"
              className="text-[#6E7480] hover:text-[#F4F5F7]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        role="region"
        aria-label="Demo mode"
        className="pointer-events-auto w-full sm:w-auto max-w-3xl flex items-center gap-2.5 sm:gap-3 pl-3 pr-1.5 py-1.5 rounded-2xl bg-[#0B0C10]/90 backdrop-blur-xl border border-[#2A2E3B] shadow-[0_12px_40px_rgba(0,0,0,0.6)]"
      >
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#7870B5]/20 border border-[#8B85B8]/40 text-[10px] font-semibold tracking-[0.14em] text-[#CBC7E8] flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-[#A8A3C9] animate-pulse motion-reduce:animate-none" />
          DEMO MODE
        </span>
        <span className="text-[11.5px] text-[#8E95A2] flex-1 min-w-0 truncate">
          <span className="hidden sm:inline">Fictional sample data · Changes are temporary and never saved</span>
          <span className="sm:hidden">Sample data · Not saved</span>
        </span>
        <Link
          to="/"
          className="hidden sm:inline-flex px-3 py-1.5 rounded-lg text-[11.5px] font-medium text-[#A1A7B3] hover:text-[#F4F5F7] transition-colors flex-shrink-0"
        >
          Exit demo
        </Link>
        <Link
          to="/signup"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-[11.5px] font-medium transition-colors flex-shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A29BDA]"
        >
          <span>Create Your Account</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};

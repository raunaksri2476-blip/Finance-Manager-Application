import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, KeyRound, Layers, Lock, ShieldCheck } from 'lucide-react';
import { EASE_OUT } from './motion';
import { Eyebrow, Reveal, RevealHeading } from './primitives';

const CONTROLS = [
  {
    icon: ShieldCheck,
    title: 'User-scoped data isolation',
    body: 'Row-level security policies isolate accounts, transactions, budgets and goals to your authenticated user ID.'
  },
  {
    icon: Lock,
    title: 'Protected application routes',
    body: 'Private financial screens require an active session and stay strictly separated from public pages.'
  },
  {
    icon: Layers,
    title: 'Per-tab session isolation',
    body: 'Each browser tab manages its own session, so signing out in one never ends unrelated sessions.'
  },
  {
    icon: KeyRound,
    title: 'HTTPS & hashed passwords',
    body: 'Traffic is delivered over HTTPS and server-side passwords are salted and hashed, never stored as plaintext.'
  }
];

const ShieldVisual: React.FC = () => {
  const reduced = useReducedMotion();
  const rings = [320, 240, 160];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.1 });
  return (
    <div ref={ref} className="relative aspect-square w-full max-w-[420px] mx-auto flex items-center justify-center" aria-hidden="true">
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(120,112,181,0.22) 0%, rgba(6,7,9,0) 62%)' }}
      />
      {rings.map((size, i) => (
        <motion.div
          key={size}
          className="absolute rounded-full border border-[#CBC7E8]/15"
          style={{ width: `${(size / 420) * 100}%`, height: `${(size / 420) * 100}%` }}
          initial={reduced ? false : { opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.12 * i, ease: EASE_OUT }}
        >
          {!reduced && inView && (
            <motion.div
              className="absolute inset-0"
              animate={{ rotate: i % 2 ? -360 : 360 }}
              transition={{ duration: 18 + i * 6, repeat: Infinity, ease: 'linear' }}
            >
              <span className="absolute -top-[3px] left-1/2 -ml-[3px] w-1.5 h-1.5 rounded-full bg-[#CBC7E8] shadow-[0_0_12px_rgba(203,199,232,0.9)]" />
            </motion.div>
          )}
        </motion.div>
      ))}
      <motion.div
        initial={reduced ? false : { opacity: 0, scale: 0.8, y: 10 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.4, ease: EASE_OUT }}
        className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[32px] vq-glass-strong vq-ring-border flex items-center justify-center"
      >
        <ShieldCheck className="w-12 h-12 text-[#F4F5F7]" strokeWidth={1.3} />
      </motion.div>

      <motion.div
        initial={reduced ? false : { opacity: 0, x: -16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.7, ease: EASE_OUT }}
        className="absolute left-0 sm:-left-4 top-[18%] vq-glass-strong rounded-xl px-3 py-2 text-[11.5px] text-[#C4C8D0] flex items-center gap-2"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] vq-pulse-dot" /> Session protected
      </motion.div>
      <motion.div
        initial={reduced ? false : { opacity: 0, x: 16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.85, ease: EASE_OUT }}
        className="absolute right-0 sm:-right-4 bottom-[20%] vq-glass-strong rounded-xl px-3 py-2 text-[11.5px] text-[#C4C8D0] flex items-center gap-2"
      >
        <Lock className="w-3.5 h-3.5 text-[#CBC7E8]" /> RLS policy · user_id
      </motion.div>
    </div>
  );
};

export const SecuritySection: React.FC = () => {
  const reduced = useReducedMotion();
  return (
    <section
      id="security"
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden"
      aria-labelledby="vq-security-title"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <Eyebrow>Security & privacy</Eyebrow>
          <RevealHeading
            id="vq-security-title"
            text={'Private by *design*,\nnot by promise.'}
            className="mt-5 text-4xl sm:text-5xl lg:text-[56px] leading-[1.05] font-medium tracking-[-0.04em] text-[#F4F5F7]"
          />
          <Reveal delay={0.15} as="p" className="mt-5 text-[15px] leading-relaxed text-[#8E95A2] max-w-lg">
            Your financial records stay scoped to your account. VYNQRO separates public browsing from
            authenticated screens and applies practical database and session controls.
          </Reveal>

          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONTROLS.map((c, i) => {
              const Icon = c.icon;
              return (
                <motion.li
                  key={c.title}
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.08 * i, ease: EASE_OUT }}
                >
                  <div className="group h-full vq-glass vq-lift rounded-2xl p-5">
                  <Icon className="w-[18px] h-[18px] text-[#A8A3C9] group-hover:text-[#E4E2F4] transition-colors" strokeWidth={1.6} />
                  <div className="mt-3 text-[14px] font-medium text-[#F4F5F7]">{c.title}</div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#8E95A2]">{c.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ul>

          <Reveal delay={0.2} className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <Link
              to="/privacy"
              className="group inline-flex items-center gap-2 text-[13.5px] text-[#E5E7EB] hover:text-white transition-colors"
            >
              Read our Privacy Policy
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <span className="inline-flex items-center gap-2 text-[12px] text-[#6E7480]">
              <Check className="w-3.5 h-3.5 text-[#34D399]" />
              We never ask for bank passwords, PINs or card CVVs.
            </span>
          </Reveal>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <ShieldVisual />
        </div>
      </div>
    </section>
  );
};

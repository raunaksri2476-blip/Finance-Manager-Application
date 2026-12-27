import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, KeyRound, Layers, Lock, ShieldCheck } from 'lucide-react';
import { EASE_OUT } from './motion';
import { Reveal, RevealHeading } from './primitives';

const CONTROLS = [
  {
    icon: ShieldCheck,
    title: 'User-scoped data isolation',
    body: 'Every request is checked on the server, so accounts, transactions, budgets and goals open only for the user they belong to.'
  },
  {
    icon: Lock,
    title: 'Protected application routes',
    body: 'Private financial screens require an active session and stay strictly separated from public pages.'
  },
  {
    icon: Layers,
    title: 'Two-step login and session control',
    body: 'Add a code from your authenticator app at login, and sign out every other device with one click.'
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
  return (
    <div className="relative aspect-square w-full max-w-[420px] mx-auto flex items-center justify-center" aria-hidden="true">
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,127,240,0.22) 0%, rgba(245,245,248,0) 62%)' }}
      />
      {rings.map((size, i) => (
        <motion.div
          key={size}
          className="absolute rounded-full border border-[#7366E3]/20"
          style={{ width: `${(size / 420) * 100}%`, height: `${(size / 420) * 100}%` }}
          initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 0px, 0) scale(0.7)' }}
          whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduced ? 0 : 1.1, delay: reduced ? 0 : 0.12 * i, ease: EASE_OUT }}
        >
          <span
            className="absolute w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-[#7366E3]"
            style={[{ left: '50%', top: '0%' }, { left: '100%', top: '50%' }, { left: '14.6%', top: '85.4%' }][i]}
          />
        </motion.div>
      ))}
      <motion.div
        initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 10px, 0) scale(0.8)' }}
        whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.4, ease: EASE_OUT }}
        className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[32px] bg-[#0B0C10] shadow-[0_30px_60px_-20px_rgba(60,48,160,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-center"
      >
        <ShieldCheck className="w-12 h-12 text-[#F4F5F7]" strokeWidth={1.3} />
      </motion.div>

      <motion.div
        initial={reduced ? false : { opacity: 0, transform: 'translate3d(-16px, 0px, 0)' }}
        whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.7, ease: EASE_OUT }}
        className="absolute left-0 sm:-left-4 top-[18%] vq-light-card rounded-xl px-3 py-2 text-[11.5px] text-[#3A3F4B] flex items-center gap-2"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" /> Session protected
      </motion.div>
      <motion.div
        initial={reduced ? false : { opacity: 0, transform: 'translate3d(16px, 0px, 0)' }}
        whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.85, ease: EASE_OUT }}
        className="absolute right-0 sm:-right-4 bottom-[20%] vq-light-card rounded-xl px-3 py-2 text-[11.5px] text-[#3A3F4B] flex items-center gap-2"
      >
        <Lock className="w-3.5 h-3.5 text-[#7366E3]" /> Owner checked · user_id
      </motion.div>
    </div>
  );
};

export const SecuritySection: React.FC = () => {
  const reduced = useReducedMotion();
  return (
    <div id="security" className="relative pt-16 sm:pt-24 pb-28 sm:pb-40 px-4 sm:px-6 lg:px-8 scroll-mt-20 overflow-hidden">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-center">
        <div className="lg:col-span-6 order-2 lg:order-1">
          <div className="text-[12px] uppercase tracking-[0.22em] text-[#6B6890]">Security & privacy</div>
          <RevealHeading
            id="vq-security-title"
            tone="light"
            text={'Private by *design*,\nnot by promise.'}
            className="vq-display mt-5 text-[34px] leading-[1.08] sm:text-[48px] lg:text-[52px] text-[#0B0C10]"
          />
          <Reveal delay={0.15} as="p" className="mt-5 text-[15px] leading-relaxed text-[#5D6372] max-w-lg">
            Your financial records stay scoped to your account. VYNQRO separates public browsing from
            authenticated screens and applies practical database and session controls.
          </Reveal>

          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONTROLS.map((c, i) => {
              const Icon = c.icon;
              return (
                <motion.li
                  key={c.title}
                  initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 16px, 0)' }}
                  whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: reduced ? 0 : 0.6, delay: reduced ? 0 : 0.08 * i, ease: EASE_OUT }}
                >
                  <div className="group h-full vq-light-card vq-lift-light rounded-2xl p-5">
                  <Icon className="w-[18px] h-[18px] text-[#7366E3] transition-colors" strokeWidth={1.6} />
                  <div className="mt-3 text-[14px] font-medium text-[#0B0C10]">{c.title}</div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5D6372]">{c.body}</p>
                  </div>
                </motion.li>
              );
            })}
          </ul>

          <Reveal delay={0.2} className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <Link
              to="/privacy"
              className="group inline-flex items-center gap-2 text-[13.5px] font-medium text-[#0B0C10] hover:text-[#7366E3] transition-colors"
            >
              Read our Privacy Policy
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <span className="inline-flex items-center gap-2 text-[12px] text-[#5D6372]">
              <Check className="w-3.5 h-3.5 text-[#059669]" />
              We never ask for bank passwords, PINs or card CVVs.
            </span>
          </Reveal>
        </div>

        <div className="lg:col-span-6 order-1 lg:order-2">
          <ShieldVisual />
        </div>
      </div>
    </div>
  );
};

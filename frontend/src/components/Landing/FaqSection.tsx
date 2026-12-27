import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { EASE_OUT } from './motion';
import { Eyebrow, Reveal, RevealHeading } from './primitives';

const FAQ_ITEMS = [
  {
    q: 'What is VYNQRO?',
    a: 'VYNQRO is a personal wealth management platform that helps you organise accounts, track expenses, plan category budgets, monitor savings goals and review financial analytics in one focused workspace.'
  },
  {
    q: 'How does it work?',
    a: 'Create an account and complete the guided setup. As you add accounts and record income or expense transactions, VYNQRO updates balances, calculates budget utilisation and refreshes your charts automatically.'
  },
  {
    q: 'Is my financial information private?',
    a: 'Yes. Your financial data belongs to your account only, the server checks the owner on every request, and private routes are never exposed publicly. You can also turn on two-step login. See our Privacy Policy for details.'
  },
  {
    q: 'Can I track multiple accounts?',
    a: 'Yes. Manage savings, checking, investment, cash and credit card accounts, filter transactions by account, and view combined net worth and allocation in one place.'
  },
  {
    q: 'Is VYNQRO free?',
    a: 'Yes. VYNQRO is currently free to use for personal account tracking, budgeting, savings goals and financial reports.'
  }
];

export const FaqSection: React.FC<{ onBookDemo: () => void }> = ({ onBookDemo }) => {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div id="faq" className="relative pt-24 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8 scroll-mt-20">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-4 lg:sticky lg:top-28 self-start">
          <Eyebrow>FAQ</Eyebrow>
          <RevealHeading
            id="vq-faq-title"
            text={'Questions,\n*answered* clearly.'}
            className="vq-display mt-5 text-[34px] leading-[1.08] sm:text-[46px] text-[#F4F5F7]"
          />
          <Reveal delay={0.15} as="p" className="mt-5 text-[15px] leading-relaxed text-[#8E95A2] max-w-sm">
            Still curious? We are happy to walk you through VYNQRO personally.
          </Reveal>
          <Reveal delay={0.25}>
            <button
              type="button"
              onClick={onBookDemo}
              className="vq-press mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl vq-glass text-[13.5px] text-[#E5E7EB] hover:text-white hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
            >
              Book a Demo
            </button>
          </Reveal>
        </div>

        <div className="lg:col-span-8 space-y-3">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = open === i;
            const panelId = `vq-faq-panel-${i}`;
            const btnId = `vq-faq-btn-${i}`;
            return (
              <motion.div
                key={item.q}
                initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 20px, 0)' }}
                whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.06 * i, ease: EASE_OUT }}
                className={`rounded-2xl border transition-colors duration-300 ${
                  isOpen ? 'bg-white/[0.04] border-white/[0.1]' : 'bg-white/[0.015] border-white/[0.06] hover:border-white/[0.1]'
                }`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group w-full flex items-center justify-between gap-6 px-5 sm:px-7 py-5 sm:py-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70 rounded-2xl"
                  >
                    <span
                      className={`vq-display text-[16px] sm:text-[18px] transition-colors ${
                        isOpen ? 'text-[#F4F5F7]' : 'text-[#C4C8D0] group-hover:text-[#F4F5F7]'
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 flex-shrink-0 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 border-[#8B85B8]/50 bg-[#8B85B8]/15 text-[#F4F5F7]'
                          : 'border-white/10 text-[#8E95A2] group-hover:text-[#F4F5F7]'
                      }`}
                      aria-hidden="true"
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.4, ease: EASE_OUT }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 sm:px-7 pb-6 pr-14 text-[14.5px] leading-relaxed text-[#8E95A2]">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

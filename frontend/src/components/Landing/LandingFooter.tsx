import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { VynqroLogoMark } from '../Brand/Logo';
import { SUPPORT_EMAIL } from '../../config/contact';
import { EASE_OUT } from './motion';

interface LandingFooterProps {
  onNavigate: (id: string) => void;
  onBookDemo: () => void;
}

const linkCls =
  'text-[13.5px] text-[#8E95A2] hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:text-[#F4F5F7] focus-visible:underline underline-offset-4';

export const LandingFooter: React.FC<LandingFooterProps> = ({ onNavigate, onBookDemo }) => {
  const reduced = useReducedMotion();
  return (
    <footer id="about" className="relative pt-20 pb-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-px vq-hairline opacity-30" aria-hidden="true" />
      <div className="relative max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10">
          <div className="col-span-2 md:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl vq-glass flex items-center justify-center">
                <VynqroLogoMark className="w-5 h-5" />
              </span>
              <span className="text-[14px] font-semibold tracking-[0.18em] text-[#F4F5F7]">VYNQRO</span>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[#8E95A2] max-w-xs">
              Personal wealth management, composed with care. Accounts, budgets, goals and insight in
              one private workspace.
            </p>
            {SUPPORT_EMAIL && (
              <a href={`mailto:${SUPPORT_EMAIL}`} className={linkCls}>
                {SUPPORT_EMAIL}
              </a>
            )}
          </div>

          <nav aria-label="Product" className="md:col-span-2 space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#5F6672]">Product</div>
            <ul className="space-y-3">
              {[
                ['product', 'Product'],
                ['features', 'Features'],
                ['story', 'Story'],
                ['how-it-works', 'How it works'],
                ['security', 'Security']
              ].map(([id, label]) => (
                <li key={id}>
                  <button type="button" onClick={() => onNavigate(id)} className={linkCls}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="md:col-span-2 space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#5F6672]">Company</div>
            <ul className="space-y-3">
              <li>
                <button type="button" onClick={onBookDemo} className={linkCls}>
                  Book a Demo
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('faq')} className={linkCls}>
                  FAQ
                </button>
              </li>
              {SUPPORT_EMAIL && (
                <li>
                  <a href={`mailto:${SUPPORT_EMAIL}`} className={linkCls}>
                    Contact
                  </a>
                </li>
              )}
            </ul>
          </nav>

          <nav aria-label="Account and legal" className="md:col-span-3 space-y-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#5F6672]">Account & legal</div>
            <ul className="space-y-3">
              <li>
                <Link to="/login" className={linkCls}>
                  Login
                </Link>
              </li>
              <li>
                <Link to="/privacy" className={linkCls}>
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className={linkCls}>
                  Terms of Service
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        {/* Oversized wordmark */}
        <motion.div
          initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, 40px, 0)' }}
          whileInView={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: reduced ? 0 : 1.2, ease: EASE_OUT }}
          className="mt-20 select-none text-center font-semibold tracking-[0.04em] leading-none text-[17vw] lg:text-[200px]"
          aria-hidden="true"
        >
          <span className="vq-text-gradient opacity-[0.08]">VYNQRO</span>
        </motion.div>

        <div className="mt-8 pt-6 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#5F6672]">
          <span>© {new Date().getFullYear()} VYNQRO. All rights reserved.</span>
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
            Personal Wealth Management · INR ₹
          </span>
        </div>
      </div>
    </footer>
  );
};

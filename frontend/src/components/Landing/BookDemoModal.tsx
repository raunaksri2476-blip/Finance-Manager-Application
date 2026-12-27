import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Calendar, AlertCircle, ArrowRight } from 'lucide-react';
import { VynqroLogoMark } from '../Brand/Logo';
import { SUPPORT_EMAIL } from '../../config/contact';

interface BookDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const BookDemoModal: React.FC<BookDemoModalProps> = ({ isOpen, onClose }) => {
  const prefersReducedMotion = useReducedMotion();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [unavailableNotice, setUnavailableNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setValidationError(null);
    setUnavailableNotice(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => nameInputRef.current?.focus(), 60);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!fullName.trim()) {
      setValidationError('Please enter your full name.');
      return;
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setValidationError('Please enter a valid email address.');
      return;
    }

    // Submission infrastructure is not yet connected to a live demo-requests
    // database/endpoint. Be transparent rather than faking a successful request.
    setUnavailableNotice(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-demo-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: EASE_OUT }}
            className="relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#0C0E13] border border-[#232734] rounded-2xl shadow-[0_28px_80px_rgba(0,0,0,0.85)]"
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-[#1A1D26] flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#141720] border border-[#262A36] flex items-center justify-center flex-shrink-0">
                  <VynqroLogoMark className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <h2
                    id="book-demo-title"
                    className="text-[16px] font-medium text-[#F4F5F7] tracking-[-0.015em]"
                  >
                    Book a Demo
                  </h2>
                  <p className="text-xs text-[#8E95A2] mt-0.5">
                    Request a guided walkthrough of VYNQRO Personal Wealth Management.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking modal"
                className="w-8 h-8 rounded-lg bg-[#141720] border border-[#242834] text-[#8E95A2] hover:text-[#F4F5F7] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B85B8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
              {validationError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-[#F87171] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{validationError}</span>
                </div>
              )}

              {unavailableNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 space-y-1.5"
                >
                  <div className="flex items-center gap-2 font-medium text-amber-100">
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span>Demo requests are not available yet</span>
                  </div>
                  <p className="text-[11.5px] text-amber-200/80 leading-relaxed pl-6">
                    Demo booking submission is not configured yet, so your request was not saved.
                    You can{' '}
                    <Link
                      to="/signup"
                      onClick={onClose}
                      className="underline text-[#F4F5F7] hover:text-white"
                    >
                      create an account
                    </Link>
                    {SUPPORT_EMAIL ? (
                      <>
                        {' '}
                        or reach us at{' '}
                        <a
                          href={`mailto:${SUPPORT_EMAIL}`}
                          className="underline text-[#F4F5F7] hover:text-white"
                        >
                          {SUPPORT_EMAIL}
                        </a>
                      </>
                    ) : (
                      ' to try VYNQRO now'
                    )}
                    .
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="demo-full-name"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  Full name <span className="text-[#E06C75]">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="demo-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#08090C] border border-[#232734] focus:border-[#8B85B8] text-xs text-[#F4F5F7] placeholder-[#5F6672] focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="demo-email"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  Email address <span className="text-[#E06C75]">*</span>
                </label>
                <input
                  id="demo-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#08090C] border border-[#232734] focus:border-[#8B85B8] text-xs text-[#F4F5F7] placeholder-[#5F6672] focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="demo-company"
                    className="block text-xs font-medium text-[#D1D5DB]"
                  >
                    Company / organisation{' '}
                    <span className="text-[#646A76] font-normal">(optional)</span>
                  </label>
                  <input
                    id="demo-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Organisation name"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#08090C] border border-[#232734] focus:border-[#8B85B8] text-xs text-[#F4F5F7] placeholder-[#5F6672] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="demo-date"
                    className="block text-xs font-medium text-[#D1D5DB]"
                  >
                    Preferred date{' '}
                    <span className="text-[#646A76] font-normal">(optional)</span>
                  </label>
                  <div className="relative">
                    <input
                      id="demo-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#08090C] border border-[#232734] focus:border-[#8B85B8] text-xs text-[#F4F5F7] placeholder-[#5F6672] focus:outline-none transition-colors [color-scheme:dark]"
                    />
                    <Calendar className="w-3.5 h-3.5 text-[#646A76] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none hidden" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="demo-message"
                  className="block text-xs font-medium text-[#D1D5DB]"
                >
                  Message <span className="text-[#646A76] font-normal">(optional)</span>
                </label>
                <textarea
                  id="demo-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share what you'd like to see in a walkthrough..."
                  className="w-full p-3.5 rounded-xl bg-[#08090C] border border-[#232734] focus:border-[#8B85B8] text-xs text-[#F4F5F7] placeholder-[#5F6672] focus:outline-none transition-colors resize-none"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#1A1D26]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#13161E] hover:bg-[#1A1E29] border border-[#242834] text-xs font-medium text-[#A1A7B3] hover:text-[#F4F5F7] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-xs font-medium transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A29BDA]"
                >
                  <span>Request Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Calendar, AlertCircle, ArrowRight, Check } from 'lucide-react';
import { VynqroLogoMark } from '../Brand/Logo';
import { api, newSubmission } from '../../app/lib/api';
import { localToday } from '../../app/lib/format';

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
  const [sending, setSending] = useState(false);
  /** The address of the saved request, once the server has confirmed it. */
  const [sentTo, setSentTo] = useState<string | null>(null);
  const submission = useRef('');
  const doneRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValidationError(null);
    setSentTo(null);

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

  useEffect(() => {
    if (sentTo) doneRef.current?.focus();
  }, [sentTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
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

    // Kept until the server answers, so a second try after a lost connection is saved once.
    submission.current ||= newSubmission();
    setSending(true);
    try {
      await api.post('/demo-requests', { name: fullName, email: emailTrimmed, company, preferredDate, message }, submission.current);
      submission.current = '';
      setFullName('');
      setEmail('');
      setCompany('');
      setPreferredDate('');
      setMessage('');
      setSentTo(emailTrimmed);
    } catch (err) {
      setValidationError((err as Error).message);
    } finally {
      setSending(false);
    }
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
            {sentTo ? (
              <div className="px-6 py-10 text-center" role="status">
                <div className="mx-auto w-11 h-11 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                  <Check className="w-5 h-5 text-[#34D399]" />
                </div>
                <h3 className="mt-4 text-[16px] font-medium text-[#F4F5F7]">Your request is in</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#8E95A2]">
                  We will write to <span className="text-[#F4F5F7] break-all">{sentTo}</span> to arrange your demo.
                </p>
                <button
                  ref={doneRef}
                  type="button"
                  onClick={onClose}
                  className="mt-6 px-5 py-2.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A29BDA]"
                >
                  Done
                </button>
              </div>
            ) : (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="p-6 space-y-4">
              {validationError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-[#F87171] flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{validationError}</span>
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
                  maxLength={80}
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
                  maxLength={254}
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
                  maxLength={120}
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
                      min={localToday()}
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
                  maxLength={1000}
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
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-xs font-medium transition-colors disabled:opacity-60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A29BDA]"
                >
                  <span>{sending ? 'Sending…' : 'Request Demo'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

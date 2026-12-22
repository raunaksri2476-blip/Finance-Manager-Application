import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { VynqroLogoMark } from '../Layout/Sidebar';
import { EASE_OUT } from './motion';

export const NAV_ITEMS = [
  { id: 'product', label: 'Product' },
  { id: 'features', label: 'Features' },
  { id: 'story', label: 'Story' },
  { id: 'how-it-works', label: 'How it works' },
  { id: 'security', label: 'Security' },
  { id: 'faq', label: 'FAQ' }
];

interface LandingNavProps {
  onNavigate: (id: string) => void;
  onBookDemo: () => void;
}

export const LandingNav: React.FC<LandingNavProps> = ({ onNavigate, onBookDemo }) => {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>('');
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const next = y > 24;
    setScrolled((prev) => (prev === next ? prev : next));
  });

  // Highlight the section currently in view.
  useEffect(() => {
    const sections = NAV_ITEMS.map((n) => document.getElementById(n.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          visible.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.25, 0.5] }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4">
      <motion.div
        initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, -16px, 0)' }}
        animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
        transition={{ duration: reduced ? 0 : 0.8, delay: reduced ? 0 : 0.15, ease: EASE_OUT }}
        className={`relative max-w-6xl mx-auto h-14 rounded-2xl px-3 sm:px-4 flex items-center justify-between gap-4 transition-[background-color,border-color,box-shadow] duration-500 ease-out ${
          scrolled
            ? 'bg-[#0B0C11]/[0.94] border border-white/[0.07] shadow-[0_10px_30px_-14px_rgba(0,0,0,0.8)]'
            : 'bg-transparent border border-transparent'
        }`}
      >
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2.5 rounded-lg px-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70"
          aria-label="VYNQRO, back to top"
        >
          <span className="w-8 h-8 rounded-[10px] vq-glass flex items-center justify-center">
            <VynqroLogoMark className="w-[18px] h-[18px]" />
          </span>
          <span className="text-[13.5px] font-semibold tracking-[0.18em] text-[#F4F5F7]">VYNQRO</span>
        </button>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5 text-[13px]">
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                aria-current={isActive ? 'true' : undefined}
                className={`relative px-3.5 py-2 rounded-lg transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70 ${
                  isActive ? 'text-[#F4F5F7]' : 'text-[#8E95A2] hover:text-[#F4F5F7]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="vq-nav-pill"
                    className="absolute inset-0 rounded-lg bg-white/[0.06] border border-white/[0.06]"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          <button
            type="button"
            onClick={onBookDemo}
            className="px-3.5 py-2 rounded-lg text-[13px] text-[#B4B9C4] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70"
          >
            Book a Demo
          </button>
          <Link
            to="/login"
            className="px-3.5 py-2 rounded-lg text-[13px] text-[#B4B9C4] hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="vq-press vq-btn-primary group inline-flex items-center gap-1.5 pl-4 pr-3 py-2 rounded-full text-[13px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CBC7E8]"
          >
            Get Started
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="vq-mobile-menu"
          className="lg:hidden w-10 h-10 rounded-xl vq-glass text-[#D1D5DB] flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]/70"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>

        {/* Scroll progress hairline */}
        {!reduced && (
          <motion.span
            aria-hidden="true"
            className={`absolute left-4 right-4 -bottom-px h-px origin-left bg-gradient-to-r from-[#7870B5] via-[#CBC7E8] to-[#7870B5] transition-opacity duration-500 ${
              scrolled ? 'opacity-60' : 'opacity-0'
            }`}
            style={{ scaleX: scrollYProgress }}
          />
        )}
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="vq-mobile-menu"
            initial={reduced ? false : { opacity: 0, transform: 'translate3d(0px, -10px, 0) scale(0.98)' }}
            animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)' }}
            exit={reduced ? undefined : { opacity: 0, transform: 'translate3d(0px, -10px, 0) scale(0.98)' }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="lg:hidden max-w-6xl mx-auto mt-2 rounded-2xl p-2 vq-glass-strong origin-top"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {NAV_ITEMS.map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  initial={reduced ? false : { opacity: 0, transform: 'translate3d(-8px, 0px, 0)' }}
                  animate={{ opacity: 1, transform: 'translate3d(0px, 0px, 0)' }}
                  transition={{ delay: reduced ? 0 : 0.04 * i, duration: 0.3, ease: EASE_OUT }}
                  className="text-left px-4 py-3 rounded-xl text-[15px] text-[#D1D5DB] hover:bg-white/[0.05] hover:text-white"
                >
                  {item.label}
                </motion.button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onBookDemo();
                }}
                className="text-left px-4 py-3 rounded-xl text-[15px] text-[#D1D5DB] hover:bg-white/[0.05] hover:text-white"
              >
                Book a Demo
              </button>
            </nav>
            <div className="grid grid-cols-2 gap-2 p-2 pt-3 mt-1 border-t border-white/[0.06]">
              <Link
                to="/login"
                className="text-center py-3 rounded-xl bg-white/[0.05] border border-white/[0.07] text-[14px] text-[#F4F5F7]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="text-center py-3 rounded-xl vq-btn-primary text-[14px] font-medium"
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

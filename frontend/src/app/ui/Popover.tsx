import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { EASE } from '../lib/motion';

interface PopoverProps {
  open: boolean;
  onClose: () => void;
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
  side?: 'bottom' | 'top';
  className?: string;
  wrapperClassName?: string;
}

/** A surface that opens next to its trigger and closes on Escape, outside clicks and focus leaving. */
export const Popover: React.FC<PopoverProps> = ({
  open, onClose, trigger, children, align = 'right', side = 'bottom', className = '', wrapperClassName = ''
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      ref.current?.querySelector<HTMLElement>('button')?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', key);
    };
  }, [open, onClose]);

  const hidden = reduced ? { opacity: 0 } : { opacity: 0, transform: `scale(0.97) translateY(${side === 'bottom' ? -4 : 4}px)` };
  return (
    <div ref={ref} className={`relative ${wrapperClassName}`}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={hidden}
            animate={{ opacity: 1, transform: 'scale(1) translateY(0px)', transition: { duration: 0.18, ease: EASE } }}
            exit={{ ...hidden, transition: { duration: 0.1 } }}
            style={{ transformOrigin: `${side === 'bottom' ? 'top' : 'bottom'} ${align}` }}
            className={`app-popover absolute z-40 ${side === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2'} ${
              align === 'right' ? 'right-0' : 'left-0'
            } ${className}`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const MenuItem: React.FC<{
  icon?: React.ElementType;
  tone?: 'default' | 'danger';
  onClick: () => void;
  children: React.ReactNode;
}> = ({ icon: Icon, tone = 'default', onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex h-10 w-full items-center gap-2.5 rounded-[9px] px-3 text-left text-[13.5px] transition-colors duration-100 ${
      tone === 'danger' ? 'text-[#FCA5A5] hover:bg-coral/[0.12]' : 'text-hi hover:bg-white/[0.07]'
    }`}
  >
    {Icon && <Icon className="h-4 w-4 flex-shrink-0 opacity-75" strokeWidth={1.8} />}
    {children}
  </button>
);

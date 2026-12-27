import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { ENTER, EXIT } from '../lib/motion';
import { useMediaQuery } from './useMediaQuery';
import { Button, IconButton } from './Button';

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]';

let openDialogs = 0;
/** Stops the page behind from scrolling without letting it shift sideways. */
const lockScroll = () => {
  openDialogs += 1;
  if (openDialogs === 1) {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.paddingRight = gap ? `${gap}px` : '';
  }
  return () => {
    openDialogs -= 1;
    if (openDialogs === 0) {
      document.documentElement.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  };
};

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md';
  /** No header or padding; the title is only read out. Opens near the top. */
  bare?: boolean;
}

/** Centered on larger screens, a bottom sheet on phones. */
export const Dialog: React.FC<DialogProps> = (props) =>
  createPortal(<AnimatePresence>{props.open && <DialogBody {...props} />}</AnimatePresence>, document.body);

const DialogBody: React.FC<DialogProps> = ({ onClose, title, description, children, size = 'md', bare }) => {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const isPhone = useMediaQuery('(max-width: 639px)');
  const reduced = useReducedMotion();
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const node = panel.current;
    const unlock = lockScroll();
    // Touch keyboards would cover the sheet, so only pointer devices focus the first field.
    const first = panel.current?.querySelector<HTMLElement>('[data-autofocus]');
    (first && !window.matchMedia('(pointer: coarse)').matches ? first : panel.current)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      // With stacked dialogs only the top one reacts.
      const layers = document.querySelectorAll('[data-dialog]');
      if (layers[layers.length - 1] !== panel.current) return;
      if (e.key === 'Escape') close.current();
      if (e.key === 'Tab' && panel.current) {
        const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent);
        if (!items.length) return;
        const edge = e.shiftKey ? items[0] : items[items.length - 1];
        if (document.activeElement === edge || document.activeElement === panel.current && e.shiftKey) {
          e.preventDefault();
          (e.shiftKey ? items[items.length - 1] : items[0]).focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      unlock();
      // Another dialog may have opened in the meantime and keeps the focus.
      const current = document.activeElement;
      if (!current || current === document.body || node?.contains(current)) previous?.focus?.({ preventScroll: true });
    };
  }, []);

  const away = reduced
    ? { opacity: 0 }
    : isPhone
      ? { opacity: 1, transform: 'translateY(100%)' }
      : { opacity: 0, transform: 'translateY(10px) scale(0.98)' };

  return (
    <div className={`app-layer fixed inset-0 z-[70] flex items-end justify-center font-body sm:p-6 ${bare ? 'sm:items-start sm:pt-[12vh]' : 'sm:items-center'}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 } }}
        exit={{ opacity: 0, transition: EXIT }}
        onClick={onClose}
        className="absolute inset-0 bg-black/70"
        aria-hidden="true"
      />
      <motion.div
        ref={panel}
        data-dialog
        role="dialog"
        aria-modal="true"
        aria-labelledby={bare ? undefined : titleId}
        aria-label={bare ? title : undefined}
        tabIndex={-1}
        initial={away}
        animate={{ opacity: 1, transform: isPhone ? 'translateY(0%)' : 'translateY(0px) scale(1)', transition: ENTER }}
        exit={{ ...away, transition: isPhone ? { duration: 0.2, ease: 'easeIn' } : EXIT }}
        className={`relative flex max-h-[92dvh] w-full flex-col rounded-t-[22px] border border-white/10 bg-ink-1 text-hi shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] !outline-none sm:rounded-[22px] ${
          size === 'sm' ? 'sm:max-w-[420px]' : 'sm:max-w-[520px]'
        }`}
      >
        {bare ? children : (
          <>
            <header className="flex items-start justify-between gap-4 px-5 pb-1 pt-5 sm:px-6 sm:pt-6">
              <div className="min-w-0">
                <h2 id={titleId} className="vq-display text-[19px] leading-tight">{title}</h2>
                {description && <p className="mt-1.5 text-[13.5px] leading-relaxed text-mid">{description}</p>}
              </div>
              <IconButton label="Close" onClick={onClose} className="-mr-2 -mt-1.5">
                <X className="h-[18px] w-[18px]" />
              </IconButton>
            </header>
            <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-6">
              {children}
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

interface ConfirmProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  busy?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmProps> = ({ open, onClose, onConfirm, title, description, confirmLabel, busy }) => (
  <Dialog open={open} onClose={onClose} title={title} description={description} size="sm">
    <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
      <Button onClick={onClose} data-autofocus>Cancel</Button>
      <Button variant="danger" onClick={onConfirm} busy={busy}>{confirmLabel}</Button>
    </div>
  </Dialog>
);

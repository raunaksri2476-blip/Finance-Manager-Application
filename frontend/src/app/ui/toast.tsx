import React, { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, TriangleAlert } from 'lucide-react';
import { ENTER, EXIT } from '../lib/motion';

interface Toast {
  id: number;
  message: string;
  tone: 'success' | 'error';
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const update = (next: Toast[]) => {
  toasts = next;
  listeners.forEach((l) => l());
};

const show = (tone: Toast['tone'], message: string) => {
  const id = nextId++;
  update([...toasts.slice(-2), { id, message, tone }]);
  window.setTimeout(() => update(toasts.filter((t) => t.id !== id)), tone === 'error' ? 6000 : 3200);
};

/** Callable from anywhere; only the toast list renders again. */
export const toast = {
  success: (message: string) => show('success', message),
  error: (error: unknown) =>
    show('error', error instanceof Error ? error.message : typeof error === 'string' ? error : 'Something went wrong. Please try again.')
};

export const Toaster: React.FC = () => {
  const items = useSyncExternalStore((l) => {
    listeners.add(l);
    return () => listeners.delete(l);
  }, () => toasts);

  return createPortal(
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[95] flex flex-col items-center gap-2 px-4 font-body md:bottom-6 md:right-6 md:left-auto md:items-end md:px-0"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout="position"
            initial={{ opacity: 0, transform: 'translateY(12px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)', transition: ENTER }}
            exit={{ opacity: 0, transition: EXIT }}
            className="app-popover flex max-w-[min(400px,100%)] items-center gap-2.5 px-4 py-3 text-[13.5px] leading-snug text-hi"
          >
            {t.tone === 'success' ? (
              <Check className="h-4 w-4 flex-shrink-0 text-mint" strokeWidth={2.4} />
            ) : (
              <TriangleAlert className="h-4 w-4 flex-shrink-0 text-coral" />
            )}
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
};

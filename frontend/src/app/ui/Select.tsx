import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { EASE } from '../lib/motion';

export interface Option {
  value: string;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
}

interface SelectProps {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** Needed only without a visible label. */
  'aria-label'?: string;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  className?: string;
  disabled?: boolean;
}

const MAX_HEIGHT = 288;

/**
 * A dropdown list with full keyboard support. Focus stays on the button, and the
 * list lives at the end of the page so a scrolling dialog can never clip it.
 */
export const Select: React.FC<SelectProps> = ({ value, options, onChange, placeholder = 'Choose', className = '', disabled, ...aria }) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState({ left: 0, width: 0, top: 0, bottom: 0, up: false });
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const listId = useMemo(() => `list-${Math.random().toString(36).slice(2, 9)}`, []);
  const selected = options.find((o) => o.value === value);

  const show = () => {
    const box = button.current!.getBoundingClientRect();
    const below = window.innerHeight - box.bottom;
    const width = Math.max(box.width, 180);
    setPlace({
      left: Math.min(box.left, window.innerWidth - width - 8),
      width,
      top: box.bottom + 6,
      bottom: window.innerHeight - box.top + 6,
      up: below < Math.min(MAX_HEIGHT, options.length * 42) + 16 && box.top > below
    });
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const pick = (index: number) => {
    setOpen(false);
    if (options[index] && options[index].value !== value) onChange(options[index].value);
  };

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      const target = e.target as Node;
      if (!button.current?.contains(target) && !list.current?.contains(target)) setOpen(false);
    };
    const onResize = () => setOpen(false);
    document.addEventListener('pointerdown', close);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', close);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    if (e.key === 'Escape') {
      e.stopPropagation(); // closes the list, not the dialog around it
      e.nativeEvent.stopImmediatePropagation();
      setOpen(false);
    } else if (e.key === 'Tab') setOpen(false);
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(last, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Home') setActive(0);
    else if (e.key === 'End') setActive(last);
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : '') + e.key.toLowerCase(), at: now };
      const match = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (match >= 0) setActive(match);
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        {...aria}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`app-input flex items-center gap-2.5 text-left ${className}`}
      >
        {selected?.icon}
        <span className={`min-w-0 flex-1 truncate ${selected ? '' : 'text-low'}`}>{selected?.label || placeholder}</span>
        <ChevronDown className={`h-4 w-4 flex-shrink-0 text-low transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={list}
              id={listId}
              role="listbox"
              initial={{ opacity: 0, transform: `scale(0.98) translateY(${place.up ? 4 : -4}px)` }}
              animate={{ opacity: 1, transform: 'scale(1) translateY(0px)', transition: { duration: 0.16, ease: EASE } }}
              exit={{ opacity: 0, transition: { duration: 0.09 } }}
              className="app-popover app-layer fixed z-[90] overflow-y-auto overscroll-contain p-1.5 font-body"
              style={{
                left: place.left,
                width: place.width,
                maxHeight: MAX_HEIGHT,
                transformOrigin: place.up ? 'bottom' : 'top',
                ...(place.up ? { bottom: place.bottom } : { top: place.top })
              }}
            >
              {options.map((o, i) => (
                <div
                  key={o.value}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  onPointerMove={() => i !== active && setActive(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => pick(i)}
                  className={`flex h-[42px] cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[13.5px] text-hi ${
                    i === active ? 'bg-white/[0.08]' : ''
                  }`}
                >
                  {o.icon}
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="app-num text-[12.5px] text-low">{o.hint}</span>}
                  {o.value === value && <Check className="h-4 w-4 flex-shrink-0 text-iris-soft" />}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { animate, useReducedMotion } from 'framer-motion';

/**
 * Glides from the previous figure to the new one. It writes straight to the
 * page, so counting never re-renders React.
 */
export const AnimatedMoney: React.FC<{ value: number; format: (n: number) => string; className?: string }> = ({
  value, format, className = ''
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (ref.current && shown.current === null) ref.current.textContent = format(reduced ? value : value * 0.9);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current ?? value * 0.9;
    shown.current = value;
    if (reduced || from === value) {
      el.textContent = format(value);
      return;
    }
    const controls = animate(from, value, {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(Math.round(v));
      },
      onComplete: () => {
        el.textContent = format(value);
      }
    });
    return () => controls.stop();
  }, [value, format, reduced]);

  return <span ref={ref} className={className} />;
};

import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { GLIDE } from '../lib/motion';

interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

/** A row of choices with one highlight that glides to the chosen one. */
export const Segmented = <T extends string>({ value, options, onChange, label, size = 'md', className = '' }: SegmentedProps<T>) => {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={`inline-flex rounded-xl border border-line bg-white/[0.03] p-1 ${className}`}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`relative flex-1 whitespace-nowrap rounded-lg font-medium transition-colors duration-150 ${
              size === 'sm' ? 'h-8 px-3 text-[12.5px]' : 'h-9 px-4 text-[13.5px]'
            } ${active ? 'text-hi' : 'text-low hover:text-mid'}`}
          >
            {active && (
              <motion.span
                layoutId={id}
                transition={GLIDE}
                className="absolute inset-0 rounded-lg border border-white/[0.07] bg-white/[0.09]"
                style={{ borderRadius: 8 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
};

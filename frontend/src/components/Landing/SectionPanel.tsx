import React from 'react';

/**
 * A full-width chapter that overlaps the previous one with a rounded leading
 * edge, so dark and light chapters hand over seamlessly. Static on purpose:
 * animating a page-tall background on scroll cost frames for little gain.
 */
export const SectionPanel: React.FC<{
  tone: 'dark' | 'light';
  id?: string;
  className?: string;
  labelledBy?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  /** Overlap with the previous chapter. */
  overlap?: boolean;
}> = ({ tone, id, className = '', labelledBy, ariaLabel, children, overlap = true }) => (
  <section
    id={id}
    aria-labelledby={labelledBy}
    aria-label={ariaLabel}
    className={`relative z-20 ${overlap ? '-mt-10 sm:-mt-12' : ''} scroll-mt-20 rounded-t-[32px] sm:rounded-t-[48px] ${
      tone === 'light' ? 'bg-[#F5F5F8] text-[#0B0C10]' : 'bg-[#060709] text-[#F4F5F7]'
    } ${className}`}
  >
    {tone === 'dark' && (
      <div
        className="absolute inset-x-0 top-0 h-px rounded-t-[inherit] bg-gradient-to-r from-transparent via-white/15 to-transparent"
        aria-hidden="true"
      />
    )}
    {children}
  </section>
);

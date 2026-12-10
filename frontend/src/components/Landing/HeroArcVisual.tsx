import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Restrained luminous curved horizon arc in VYNQRO's obsidian, silver-white,
 * and muted violet palette.
 *
 * Performance-refined:
 * - Plays a single smooth 750ms illumination entrance (no infinite background loop).
 * - Uses pure feathered radial gradients and layered SVG strokes instead of
 *   expensive CSS `filter: blur()` or SVG `<feGaussianBlur>` filters.
 */
export const HeroArcVisual: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.75, ease: EASE_OUT }}
      className="relative w-full max-w-[1040px] mx-auto h-[170px] sm:h-[220px] md:h-[260px] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Pure feathered radial gradient halo (zero CSS filter:blur cost) */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 0.75, scale: 1 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.85, ease: EASE_OUT }}
        className="absolute left-1/2 -translate-x-1/2 top-0 w-[88%] h-[230px]"
        style={{
          background:
            'radial-gradient(ellipse 50% 48% at 50% 48%, rgba(139, 133, 184, 0.34) 0%, rgba(102, 94, 160, 0.14) 38%, rgba(6, 7, 9, 0) 70%)'
        }}
      />

      {/* Precision SVG Curved Arc Crest (no SVG feGaussianBlur filter) */}
      <svg
        viewBox="0 0 1000 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <radialGradient id="vynqroArcBody" cx="50%" cy="100%" r="72%" fx="50%" fy="28%">
            <stop offset="0%" stopColor="#08090D" stopOpacity="1" />
            <stop offset="72%" stopColor="#0C0D14" stopOpacity="1" />
            <stop offset="92%" stopColor="#3B3561" stopOpacity="0.62" />
            <stop offset="98%" stopColor="#9C95CC" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#F4F5F7" stopOpacity="0.92" />
          </radialGradient>

          <linearGradient id="vynqroRimStroke" x1="8%" y1="65%" x2="92%" y2="65%">
            <stop offset="0%" stopColor="#1B1D27" stopOpacity="0.08" />
            <stop offset="22%" stopColor="#6D66A3" stopOpacity="0.52" />
            <stop offset="44%" stopColor="#CBC7E8" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="56%" stopColor="#CBC7E8" stopOpacity="0.92" />
            <stop offset="78%" stopColor="#6D66A3" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#1B1D27" stopOpacity="0.08" />
          </linearGradient>

          <linearGradient id="vynqroInnerRim" x1="15%" y1="70%" x2="85%" y2="70%">
            <stop offset="0%" stopColor="#5D568E" stopOpacity="0" />
            <stop offset="50%" stopColor="#8B85B8" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#5D568E" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Layered soft rim strokes (GPU-cheap replacement for feGaussianBlur) */}
        <ellipse
          cx="500"
          cy="473"
          rx="455"
          ry="415"
          fill="none"
          stroke="url(#vynqroRimStroke)"
          strokeWidth="14"
          opacity="0.12"
        />
        <ellipse
          cx="500"
          cy="474"
          rx="455"
          ry="415"
          fill="none"
          stroke="url(#vynqroRimStroke)"
          strokeWidth="6"
          opacity="0.22"
        />

        {/* Dark obsidian planetary body */}
        <ellipse cx="500" cy="475" rx="455" ry="415" fill="url(#vynqroArcBody)" />

        {/* Crisp silver-violet top horizon edge — single smooth reveal */}
        <motion.ellipse
          cx="500"
          cy="475"
          rx="455"
          ry="415"
          fill="none"
          stroke="url(#vynqroRimStroke)"
          strokeWidth="2.1"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: 0.1, ease: EASE_OUT }}
        />

        {/* Subtle inner concentric contour line */}
        <ellipse
          cx="500"
          cy="492"
          rx="438"
          ry="398"
          fill="none"
          stroke="url(#vynqroInnerRim)"
          strokeWidth="1"
        />
      </svg>

      {/* Seamless bottom fade */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 z-20"
        style={{
          background: 'linear-gradient(180deg, rgba(6,7,9,0) 0%, #060709 100%)'
        }}
      />
    </motion.div>
  );
};

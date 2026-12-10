import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Restrained luminous curved horizon arc inspired by the reference video's
 * dark planetary crest behind the hero dashboard, styled in VYNQRO's obsidian,
 * silver-white, and muted violet palette.
 */
export const HeroArcVisual: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-[1040px] mx-auto h-[170px] sm:h-[220px] md:h-[260px] pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Soft muted-violet radial halo behind the arc crest — slowly illuminates */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
        animate={
          prefersReducedMotion
            ? { opacity: 0.6, scale: 1 }
            : { opacity: [0.45, 0.68, 0.52], scale: [0.98, 1.03, 0.99] }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                opacity: { duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' },
                scale: { duration: 8, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
              }
        }
        className="absolute left-1/2 -translate-x-1/2 top-4 w-[66%] h-[210px] rounded-full blur-[54px] will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(139, 133, 184, 0.42) 0%, rgba(102, 94, 160, 0.14) 42%, rgba(6, 7, 9, 0) 68%)'
        }}
      />

      {/* Precision SVG Curved Arc Crest */}
      <svg
        viewBox="0 0 1000 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10"
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          {/* Outer diffused ring glow */}
          <radialGradient id="vynqroArcBody" cx="50%" cy="100%" r="72%" fx="50%" fy="28%">
            <stop offset="0%" stopColor="#08090D" stopOpacity="1" />
            <stop offset="72%" stopColor="#0C0D14" stopOpacity="1" />
            <stop offset="92%" stopColor="#3B3561" stopOpacity="0.65" />
            <stop offset="98%" stopColor="#9C95CC" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F4F5F7" stopOpacity="0.95" />
          </radialGradient>

          {/* Luminous silver-to-violet rim stroke */}
          <linearGradient id="vynqroRimStroke" x1="8%" y1="65%" x2="92%" y2="65%">
            <stop offset="0%" stopColor="#1B1D27" stopOpacity="0.1" />
            <stop offset="22%" stopColor="#6D66A3" stopOpacity="0.55" />
            <stop offset="44%" stopColor="#CBC7E8" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="56%" stopColor="#CBC7E8" stopOpacity="0.95" />
            <stop offset="78%" stopColor="#6D66A3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#1B1D27" stopOpacity="0.1" />
          </linearGradient>

          {/* Secondary subtle inner ring */}
          <linearGradient id="vynqroInnerRim" x1="15%" y1="70%" x2="85%" y2="70%">
            <stop offset="0%" stopColor="#5D568E" stopOpacity="0" />
            <stop offset="50%" stopColor="#8B85B8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#5D568E" stopOpacity="0" />
          </linearGradient>

          <filter id="vynqroSoftBlur" x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="7" />
          </filter>
        </defs>

        {/* Soft blurred glow rim behind crisp crest */}
        <ellipse
          cx="500"
          cy="470"
          rx="455"
          ry="415"
          fill="none"
          stroke="url(#vynqroRimStroke)"
          strokeWidth="18"
          opacity="0.45"
          filter="url(#vynqroSoftBlur)"
        />

        {/* Dark obsidian planetary body */}
        <ellipse
          cx="500"
          cy="475"
          rx="455"
          ry="415"
          fill="url(#vynqroArcBody)"
        />

        {/* Crisp silver-violet top horizon edge — smooth illumination reveal */}
        <motion.ellipse
          cx="500"
          cy="475"
          rx="455"
          ry="415"
          fill="none"
          stroke="url(#vynqroRimStroke)"
          strokeWidth="2.2"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 1.15, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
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

      {/* Bottom fade mask so the arc melts seamlessly behind the dashboard showcase */}
      <div
        className="absolute inset-x-0 bottom-0 h-20 z-20"
        style={{
          background: 'linear-gradient(180deg, rgba(6,7,9,0) 0%, #060709 100%)'
        }}
      />
    </motion.div>
  );
};

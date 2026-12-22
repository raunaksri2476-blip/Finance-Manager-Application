import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Reveal, RevealHeading } from './primitives';
import { useSmoothProgress } from './motion';

/**
 * Closing card. As it scrolls into place a violet sunrise grows from the
 * bottom edge, with an emerald glint on the horizon. Scale and opacity only.
 */
export const FinalCta: React.FC<{ onBookDemo: () => void }> = ({ onBookDemo }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'center 0.55'] });
  const p = useSmoothProgress(raw);
  const sunScale = useTransform(p, [0, 1], [0.55, 1]);
  const sunOpacity = useTransform(p, [0, 1], [0.15, 1]);
  const arcY = useTransform(p, [0, 1], ['40%', '0%']);

  return (
    <div className="relative px-4 sm:px-6 lg:px-8 pt-8 pb-24 sm:pb-32" aria-labelledby="vq-cta-title" role="region">
      <div
        ref={ref}
        className="relative max-w-7xl mx-auto rounded-[28px] sm:rounded-[40px] border border-white/[0.08] bg-[#08080D] overflow-hidden"
      >
        {/* sunrise */}
        <div className="absolute inset-x-0 bottom-0 h-full pointer-events-none" aria-hidden="true">
          <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[1000px] sm:w-[1400px] aspect-[2/1]">
            <motion.div
              className="w-full h-full origin-bottom will-change-transform"
              style={{
                background:
                  'radial-gradient(ellipse 50% 90% at 50% 100%, rgba(156,146,247,0.65) 0%, rgba(115,102,227,0.32) 30%, rgba(60,48,160,0.12) 55%, rgba(8,8,13,0) 75%)',
                ...(reduced ? {} : { scale: sunScale, opacity: sunOpacity })
              }}
            />
          </div>
          <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[760px] sm:w-[1100px] aspect-[2/1] translate-y-[38%]">
            <motion.div
              className="w-full h-full rounded-t-full border-t border-[#CBC7E8]/40"
              style={reduced ? undefined : { y: arcY }}
            />
          </div>
          <div className="absolute left-1/2 bottom-[18%] -translate-x-1/2 w-56 h-px bg-gradient-to-r from-transparent via-[#34D399]/60 to-transparent" />
        </div>
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" aria-hidden="true" />

        <div className="relative px-6 sm:px-12 pt-20 sm:pt-28 pb-40 sm:pb-56 text-center flex flex-col items-center">
          <Reveal className="text-[12px] uppercase tracking-[0.22em] text-[#A8A3C9]">Get started</Reveal>
          <RevealHeading
            id="vq-cta-title"
            text={'Begin with *clarity*.\nGrow with confidence.'}
            className="vq-display mt-5 text-[34px] leading-[1.06] sm:text-[52px] lg:text-[64px] text-[#F4F5F7]"
          />
          <Reveal delay={0.25} as="p" className="mt-6 text-[15px] sm:text-[17px] text-[#9BA1AD] max-w-lg leading-relaxed">
            Join VYNQRO today and build a clearer picture of your personal wealth. Free for personal use.
          </Reveal>
          <Reveal delay={0.35} className="mt-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
            <Link
              to="/signup"
              className="vq-press vq-btn-primary group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-[14.5px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CBC7E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08080D]"
            >
              Create your free account
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <button
              type="button"
              onClick={onBookDemo}
              className="vq-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-[#E5E7EB] text-[14.5px] font-medium hover:text-white hover:bg-white/[0.1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
            >
              Book a Demo
            </button>
          </Reveal>
        </div>
      </div>
    </div>
  );
};

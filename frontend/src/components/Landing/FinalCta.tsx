import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Reveal, RevealHeading } from './primitives';
import { useSmoothProgress } from './motion';

export const FinalCta: React.FC<{ onBookDemo: () => void }> = ({ onBookDemo }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scrollYProgress = useSmoothProgress(raw);
  const glowScale = useTransform(scrollYProgress, [0, 1], [0.6, 1]);
  const glowOpacity = useTransform(scrollYProgress, [0, 1], [0.2, 1]);
  const arcY = useTransform(scrollYProgress, [0, 1], [120, 0]);

  return (
    <section
      ref={ref}
      className="relative py-32 sm:py-48 px-4 sm:px-6 lg:px-8 overflow-hidden"
      aria-labelledby="vq-cta-title"
    >
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1100px] max-w-[180vw] h-[700px] pointer-events-none"
        aria-hidden="true"
      >
        <motion.div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(ellipse 45% 50% at 50% 55%, rgba(120,112,181,0.30) 0%, rgba(120,112,181,0.08) 45%, rgba(6,7,9,0) 72%)',
            ...(reduced ? { opacity: 0.8 } : { scale: glowScale, opacity: glowOpacity })
          }}
        />
      </div>
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[58%] w-[1400px] max-w-[220vw] aspect-[2/1] pointer-events-none"
        aria-hidden="true"
      >
        <motion.div
          className="w-full h-full rounded-t-full border-t border-[#CBC7E8]/25"
          style={reduced ? undefined : { y: arcY }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto text-center flex flex-col items-center">
        <RevealHeading
          id="vq-cta-title"
          text={'Begin with *clarity*.\nGrow with confidence.'}
          className="text-[42px] leading-[1.03] sm:text-6xl lg:text-[84px] font-medium tracking-[-0.045em] text-[#F4F5F7]"
        />
        <Reveal delay={0.25} as="p" className="mt-7 text-[15px] sm:text-[17px] text-[#9BA1AD] max-w-lg leading-relaxed">
          Join VYNQRO today and build a clearer picture of your personal wealth. Free for personal use.
        </Reveal>
        <Reveal delay={0.35} className="mt-10 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Link
            to="/signup"
            className="vq-press group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#F4F5F7] text-[#0A0B0F] text-[14.5px] font-medium hover:bg-white hover:shadow-[0_26px_70px_-14px_rgba(203,199,232,0.75)] shadow-[0_20px_60px_-15px_rgba(203,199,232,0.6)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#CBC7E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060709]"
          >
            Create your free account
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <button
            type="button"
            onClick={onBookDemo}
            className="vq-press w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl vq-glass text-[#E5E7EB] text-[14.5px] font-medium hover:text-white hover:border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
          >
            Book a Demo
          </button>
        </Reveal>
      </div>
    </section>
  );
};

import React, { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { LandingNav } from '../components/Landing/LandingNav';
import { CinematicHero } from '../components/Landing/CinematicHero';
import { ProductIntro } from '../components/Landing/ProductIntro';
import { FeatureBento } from '../components/Landing/FeatureBento';
import { SectionPanel } from '../components/Landing/SectionPanel';
import { IntroLoader, shouldPlayIntro } from '../components/Landing/IntroLoader';
import { FinancialStory } from '../components/Landing/FinancialStory';
import { HowItWorks } from '../components/Landing/HowItWorks';
import { SecuritySection } from '../components/Landing/SecuritySection';
import { FaqSection } from '../components/Landing/FaqSection';
import { FinalCta } from '../components/Landing/FinalCta';
import { LandingFooter } from '../components/Landing/LandingFooter';
import { BookDemoModal } from '../components/Landing/BookDemoModal';

/**
 * Public marketing landing page for VYNQRO.
 * Composition only: each cinematic section lives in components/Landing.
 */
export const LandingPage: React.FC = () => {
  const reduced = useReducedMotion();
  const [bookDemoOpen, setBookDemoOpen] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(shouldPlayIntro);
  const endIntro = useCallback(() => setIntroPlaying(false), []);

  const openDemo = useCallback(() => setBookDemoOpen(true), []);
  const closeDemo = useCallback(() => setBookDemoOpen(false), []);

  const scrollToSection = useCallback(
    (id: string) => {
      const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior });
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
    },
    [reduced]
  );

  // Start at the top when arriving on the landing page.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#060709] text-[#F4F5F7] font-sans antialiased overflow-x-clip selection:bg-[#7870B5]/40 selection:text-white">
      <a
        href="#features"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection('features');
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#F4F5F7] focus:text-[#0A0B0F] focus:text-sm"
      >
        Skip to content
      </a>

      <LandingNav onNavigate={scrollToSection} onBookDemo={openDemo} />

      {introPlaying && <IntroLoader onDone={endIntro} />}

      <main>
        {/* Dark hero stays pinned while the first light chapter rises over it */}
        <CinematicHero onBookDemo={openDemo} ready={!introPlaying}>
          <ProductIntro />
        </CinematicHero>

        <SectionPanel tone="dark" id="features" labelledBy="vq-features-title">
          <FeatureBento />
          <FinancialStory />
        </SectionPanel>

        <SectionPanel tone="light" ariaLabel="How it works and security">
          <HowItWorks />
          <SecuritySection />
        </SectionPanel>

        <SectionPanel tone="dark" ariaLabel="Questions and get started">
          <FaqSection onBookDemo={openDemo} />
          <FinalCta onBookDemo={openDemo} />
          <LandingFooter onNavigate={scrollToSection} onBookDemo={openDemo} />
        </SectionPanel>
      </main>

      <BookDemoModal isOpen={bookDemoOpen} onClose={closeDemo} />
    </div>
  );
};

export default LandingPage;

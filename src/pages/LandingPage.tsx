import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring
} from 'framer-motion';
import {
  ArrowLeftRight,
  Wallet,
  PieChart,
  Target,
  BarChart2,
  LayoutGrid,
  ShieldCheck,
  Lock,
  Layers,
  KeyRound,
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Check
} from 'lucide-react';
import { VynqroLogoMark } from '../components/Layout/Sidebar';
import { HeroArcVisual } from '../components/Landing/HeroArcVisual';
import { DashboardPreviewFrame } from '../components/Landing/DashboardPreviewFrame';
import { BookDemoModal } from '../components/Landing/BookDemoModal';

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FEATURES = [
  {
    icon: ArrowLeftRight,
    tag: 'LEDGER',
    title: 'Smart Expense Tracking',
    description:
      'Log daily inflows and outflows with automatic account balance updates, category tags, search, and date filtering.',
    span: 'lg:col-span-2',
    accent: '#E06C75'
  },
  {
    icon: Wallet,
    tag: 'ACCOUNTS',
    title: 'Account Management',
    description:
      'Track savings, checking, credit cards, cash wallets, and investment accounts in Indian Rupees (₹) from one place.',
    span: 'lg:col-span-1',
    accent: '#8B85B8'
  },
  {
    icon: PieChart,
    tag: 'LIMITS',
    title: 'Budget Planning',
    description:
      'Set monthly category budgets and monitor utilisation with clear healthy, warning, and exceeded thresholds.',
    span: 'lg:col-span-1',
    accent: '#34D399'
  },
  {
    icon: Target,
    tag: 'MILESTONES',
    title: 'Savings Goals',
    description:
      'Create personal financial targets with deadlines, record deposits toward each goal, and watch completion progress update.',
    span: 'lg:col-span-2',
    accent: '#8B85B8'
  },
  {
    icon: BarChart2,
    tag: 'INSIGHTS',
    title: 'Wealth Analytics',
    description:
      'Explore net worth trajectories, asset distribution donuts, and cashflow performance across selectable timeframes.',
    span: 'lg:col-span-2',
    accent: '#94A3B8'
  },
  {
    icon: LayoutGrid,
    tag: 'SUMMARY',
    title: 'Financial Overview',
    description:
      'Review net worth, sortable portfolio holdings, recent transactions, and budgets in a distraction-free workspace.',
    span: 'lg:col-span-1',
    accent: '#34D399'
  }
];

const STEPS = [
  {
    num: '01',
    title: 'Create your account.',
    description:
      'Register in moments and move through the guided first-login setup wizard to configure your profile and default currency.'
  },
  {
    num: '02',
    title: 'Organise your finances.',
    description:
      'Add your bank, savings, cash, credit, or investment accounts, define monthly category budgets, and set personal savings goals.'
  },
  {
    num: '03',
    title: 'Track and understand your wealth.',
    description:
      'Record transactions to keep balances automatically in sync, inspect wealth trends by timeframe, and export spending reports.'
  }
];

const SECURITY_CONTROLS = [
  {
    icon: ShieldCheck,
    title: 'User-Scoped Row Level Security',
    description:
      'Supabase PostgreSQL RLS policies isolate accounts, transactions, budgets, and goals to the authenticated user ID.'
  },
  {
    icon: Lock,
    title: 'Protected Application Routes',
    description:
      'Private financial pages require an active authenticated session and remain strictly separated from public pages.'
  },
  {
    icon: Layers,
    title: 'Per-Tab Session Isolation',
    description:
      'Each browser tab manages an isolated session with local sign-out scope so signing out does not terminate unrelated active sessions.'
  },
  {
    icon: KeyRound,
    title: 'HTTPS Delivery & Hashed Passwords',
    description:
      'Traffic is delivered over HTTPS, and server-side passwords are salted and hashed with bcryptjs rather than stored as plaintext.'
  }
];

const FAQ_ITEMS = [
  {
    question: 'What is VYNQRO?',
    answer:
      'VYNQRO is a personal wealth management platform designed to help you organise accounts, track expenses, plan category budgets, monitor savings goals, and review financial analytics in one focused dark workspace.'
  },
  {
    question: 'How does it work?',
    answer:
      'Create an account and complete the guided setup wizard. As you add accounts and record income or expense transactions, VYNQRO automatically updates balances, calculates budget utilisation, and renders your dashboard charts.'
  },
  {
    question: 'Is my financial information private?',
    answer:
      'Yes. Your personal financial data is scoped to your authenticated account using Row Level Security policies in the database, and private dashboard routes are never exposed publicly. See our Privacy Policy for details.'
  },
  {
    question: 'Can I track multiple accounts?',
    answer:
      'Yes. You can manage multiple Savings, Checking, Investment, Cash, and Credit Card accounts, filter transactions by account, and view combined net worth and portfolio allocation in one place.'
  },
  {
    question: 'Is VYNQRO free?',
    answer:
      'Yes. VYNQRO is currently free to use for personal account tracking, budgeting, savings goals, and financial reports.'
  }
];

export const LandingPage: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [bookDemoOpen, setBookDemoOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [activeNav, setActiveNav] = useState<string>('home');

  const showcaseRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLElement>(null);

  // Subtle GPU-composited parallax depth for the dashboard showcase
  const { scrollYProgress: showcaseProgress } = useScroll({
    target: showcaseRef,
    offset: ['start end', 'end start']
  });
  const showcaseParallaxY = useTransform(showcaseProgress, [0, 1], [10, -10]);

  // Scroll-driven timeline progress line across the 3 "How It Works" steps
  const { scrollYProgress: timelineRaw } = useScroll({
    target: howItWorksRef,
    offset: ['start 0.82', 'center 0.52']
  });
  const timelineScaleX = useSpring(timelineRaw, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001
  });

  const scrollToSection = (sectionId: string) => {
    setActiveNav(sectionId);
    setMobileNavOpen(false);
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const revealVariants = {
    hidden: prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: prefersReducedMotion ? 0 : 0.55,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EASE_OUT
      }
    })
  };

  return (
    <div id="home" className="min-h-screen bg-[#060709] text-[#F4F5F7] font-sans antialiased overflow-x-clip">
      {/* 1. COMPACT FLOATING TRANSLUCENT NAVIGATION BAR */}
      <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3">
        <div className="max-w-6xl mx-auto h-14 bg-[#0B0C10]/80 backdrop-blur-xl border border-[#1E212B] rounded-2xl px-4 sm:px-5 flex items-center justify-between gap-4 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
          {/* Left: VYNQRO Logo & Wordmark */}
          <button
            type="button"
            onClick={() => scrollToSection('home')}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B85B8] rounded-lg"
          >
            <div className="w-7 h-7 rounded-lg bg-[#14161D] border border-[#262A36] flex items-center justify-center flex-shrink-0">
              <VynqroLogoMark className="w-[18px] h-[18px]" />
            </div>
            <span className="text-[14px] font-semibold tracking-[0.08em] text-[#F4F5F7]">
              VYNQRO
            </span>
          </button>

          {/* Center: Minimal Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 text-[12.5px]">
            {[
              { id: 'home', label: 'Home' },
              { id: 'features', label: 'Features' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'security', label: 'Security' },
              { id: 'faq', label: 'FAQ' }
            ].map((item) => {
              const isSelected = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3 py-1.5 rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B85B8] ${
                    isSelected
                      ? 'text-[#F4F5F7] bg-[#151821]'
                      : 'text-[#8E95A2] hover:text-[#F4F5F7] hover:bg-[#12141B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setBookDemoOpen(true)}
              className="px-3 py-1.5 rounded-lg text-[#8E95A2] hover:text-[#F4F5F7] hover:bg-[#12141B] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#8B85B8]"
            >
              Book a Demo
            </button>
          </nav>

          {/* Right: Simple Login link & Highlighted Get Started button */}
          <div className="hidden md:flex items-center gap-2.5">
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-[#A1A7B3] hover:text-[#F4F5F7] transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#7870B5] hover:bg-[#867EC4] border border-[#9B94D4]/40 text-[#FAFAFA] text-xs font-medium transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
            >
              <span>Get Started</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            className="md:hidden w-8 h-8 rounded-lg bg-[#14161D] border border-[#242834] text-[#A1A7B3] hover:text-[#F4F5F7] flex items-center justify-center"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="md:hidden max-w-6xl mx-auto mt-2 bg-[#0D0F14]/95 backdrop-blur-xl border border-[#222531] rounded-2xl p-3 space-y-2 shadow-2xl"
            >
              <div className="flex flex-col space-y-1 text-sm text-[#A1A7B3]">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'features', label: 'Features' },
                  { id: 'how-it-works', label: 'How It Works' },
                  { id: 'security', label: 'Security' },
                  { id: 'faq', label: 'FAQ' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="text-left px-3 py-2 rounded-lg hover:bg-[#161922] hover:text-[#F4F5F7]"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileNavOpen(false);
                    setBookDemoOpen(true);
                  }}
                  className="text-left px-3 py-2 rounded-lg hover:bg-[#161922] hover:text-[#F4F5F7]"
                >
                  Book a Demo
                </button>
              </div>
              <div className="pt-2 border-t border-[#1E212B] flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#151821] border border-[#242834] text-[#F4F5F7] text-xs font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#7870B5] text-white text-xs font-medium"
                >
                  Get Started
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main>
        {/* 2. HERO SECTION + GLOWING CURVED HORIZON ARC + LARGE DASHBOARD SHOWCASE */}
        <section className="relative pt-14 sm:pt-20 pb-20 sm:pb-28 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            {/* Hero Typography Stack */}
            <div className="max-w-3xl mx-auto text-center space-y-6 relative z-20">
              <motion.div
                initial="hidden"
                animate="visible"
                custom={0}
                variants={revealVariants}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#101218] border border-[#232734] text-[11px] text-[#A1A7B3]"
              >
                <span className="px-2 py-0.5 rounded-full bg-[#7870B5]/25 border border-[#8B85B8]/40 text-[#CBC7E8] text-[10px] font-medium">
                  VYNQRO
                </span>
                <span>Personal Wealth Management</span>
                <ArrowRight className="w-3 h-3 text-[#6E7480]" />
              </motion.div>

              <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-medium tracking-[-0.04em] leading-[1.04] text-[#F4F5F7]">
                <motion.span
                  initial="hidden"
                  animate="visible"
                  custom={0.05}
                  variants={revealVariants}
                  className="block"
                >
                  Your Money.
                </motion.span>
                <motion.span
                  initial="hidden"
                  animate="visible"
                  custom={0.13}
                  variants={revealVariants}
                  className="block"
                >
                  Your Vision.
                </motion.span>
                <motion.span
                  initial="hidden"
                  animate="visible"
                  custom={0.21}
                  variants={revealVariants}
                  className="block text-[#A8A3C9]"
                >
                  Your Future.
                </motion.span>
              </h1>

              <motion.p
                initial="hidden"
                animate="visible"
                custom={0.28}
                variants={revealVariants}
                className="text-sm sm:text-base text-[#8E95A2] leading-relaxed max-w-xl mx-auto"
              >
                Take control of your financial life with a smarter way to track accounts, manage
                expenses, build budgets and understand your wealth.
              </motion.p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={0.34}
                  variants={revealVariants}
                >
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-xs sm:text-[13px] font-medium transition-colors shadow-[0_10px_30px_-8px_rgba(120,112,181,0.55),inset_0_1px_0_rgba(255,255,255,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A29BDA]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>

                <motion.div
                  initial="hidden"
                  animate="visible"
                  custom={0.41}
                  variants={revealVariants}
                >
                  <button
                    type="button"
                    onClick={() => setBookDemoOpen(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0E1015] hover:bg-[#161922] border border-[#232734] text-[#D1D5DB] hover:text-[#F4F5F7] text-xs sm:text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
                  >
                    <span>Book a Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8E95A2]" />
                  </button>
                </motion.div>
              </div>
            </div>

            {/* Luminous Curved Horizon Arc directly beneath the Hero CTA */}
            <div className="mt-4 sm:mt-6 relative z-10">
              <HeroArcVisual />
            </div>

            {/* Large Prominent Product Dashboard Showcase rising seamlessly over the arc */}
            <div
              ref={showcaseRef}
              id="showcase"
              className="relative z-20 -mt-16 sm:-mt-24 md:-mt-28 max-w-5xl mx-auto scroll-mt-24"
            >
              <motion.div
                style={{ y: prefersReducedMotion ? 0 : showcaseParallaxY }}
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97, y: 20 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.6, delay: 0.12, ease: EASE_OUT }}
                className="will-change-transform"
              >
                <DashboardPreviewFrame interactive={true} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. FEATURES BENTO GRID (RedSun-inspired refined dark bento architecture) */}
        <section
          id="features"
          className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-t border-[#161922] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto space-y-14">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={revealVariants}
              className="max-w-2xl mx-auto text-center space-y-3"
            >
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                Powerful Capabilities
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
                Built for clarity across every rupee.
              </h2>
              <p className="text-sm text-[#8E95A2] leading-relaxed">
                Six integrated modules working together to give you complete visibility into your
                personal finances.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map((feat, idx) => {
                const FeatIcon = feat.icon;
                return (
                  <motion.div
                    key={feat.title}
                    initial="hidden"
                    whileInView="visible"
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    viewport={{ once: true, amount: 0.15 }}
                    custom={idx * 0.055}
                    variants={revealVariants}
                    transition={{ duration: 0.22, ease: EASE_OUT }}
                    className={`${feat.span} group relative bg-[#0B0D11] border border-[#1E212B] hover:border-[#2E3342] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors duration-200 overflow-hidden will-change-transform`}
                  >
                    {/* Subtle top-edge highlight on hover */}
                    <div
                      className="absolute inset-x-0 top-0 h-px opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${feat.accent}88 50%, transparent 100%)`
                      }}
                      aria-hidden="true"
                    />

                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#13161E] border border-[#232734] flex items-center justify-center text-[#D1D5DB] group-hover:border-[#343A4C] group-hover:text-white transition-all duration-200">
                        <FeatIcon
                          className="w-[18px] h-[18px] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3"
                          strokeWidth={1.7}
                        />
                      </div>
                      <span className="text-[10px] font-mono tracking-[0.12em] text-[#646A76] uppercase">
                        {feat.tag}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-[17px] font-medium text-[#F4F5F7] tracking-[-0.015em]">
                        {feat.title}
                      </h3>
                      <p className="text-[13.5px] text-[#8E95A2] leading-relaxed max-w-lg">
                        {feat.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS (Spacious 3-step editorial cadence with scroll-animated timeline) */}
        <section
          ref={howItWorksRef}
          id="how-it-works"
          className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 bg-[#08090D] border-t border-[#161922] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={revealVariants}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div className="max-w-xl space-y-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                  How It Works
                </div>
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
                  From scattered accounts to structured clarity.
                </h2>
              </div>
              <p className="text-sm text-[#8E95A2] max-w-sm leading-relaxed">
                Three calm steps to set up your personal wealth workspace and stay on top of every
                category.
              </p>
            </motion.div>

            {/* Scroll-driven horizontal connecting timeline */}
            <div className="relative">
              <div
                className="hidden md:block relative h-[2px] mb-5 rounded-full bg-[#1B1E28] overflow-hidden"
                aria-hidden="true"
              >
                <motion.div
                  className="absolute inset-0 origin-left bg-gradient-to-r from-[#5D568E] via-[#A8A3C9] to-[#E5E7EB] will-change-transform"
                  style={{ scaleX: prefersReducedMotion ? 1 : timelineScaleX }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-[#1B1E28] border border-[#1E212B] rounded-2xl overflow-hidden">
                {STEPS.map((step, idx) => (
                  <motion.div
                    key={step.num}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    custom={idx * 0.1}
                    variants={revealVariants}
                    className="bg-[#0B0D11] p-7 sm:p-8 flex flex-col justify-between gap-8"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-mono font-medium text-[#A8A3C9] px-2.5 py-1 rounded-lg bg-[#141720] border border-[#242836]">
                        {step.num}
                      </span>
                      <span className="h-px flex-1 ml-4 bg-[#1B1E28]" aria-hidden="true" />
                    </div>
                    <div className="space-y-2.5">
                      <h3 className="text-[18px] font-medium text-[#F4F5F7] tracking-[-0.015em]">
                        {step.title}
                      </h3>
                      <p className="text-[13.5px] text-[#8E95A2] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. SECURITY & PRIVACY (RedSun editorial split with luminous concentric shield emblem) */}
        <section
          id="security"
          className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-t border-[#161922] scroll-mt-16"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Honest, verified controls */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={revealVariants}
              className="lg:col-span-7 space-y-7"
            >
              <div className="space-y-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                  Security & Privacy
                </div>
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
                  Your financial records stay scoped to your account.
                </h2>
                <p className="text-sm text-[#8E95A2] leading-relaxed max-w-xl">
                  VYNQRO separates public browsing from authenticated financial screens and applies
                  practical database and session controls to keep personal entries private.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SECURITY_CONTROLS.map((ctrl) => {
                  const CtrlIcon = ctrl.icon;
                  return (
                    <div
                      key={ctrl.title}
                      className="bg-[#0B0D11] border border-[#1E212B] rounded-xl p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-[#F4F5F7] text-[13.5px] font-medium">
                        <CtrlIcon className="w-4 h-4 text-[#8B85B8] flex-shrink-0" strokeWidth={1.75} />
                        <span>{ctrl.title}</span>
                      </div>
                      <p className="text-[12.5px] text-[#8E95A2] leading-relaxed">
                        {ctrl.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to="/privacy"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#13161E] hover:bg-[#1B1F2A] border border-[#262A36] text-xs font-medium text-[#F4F5F7] transition-colors"
                >
                  <span>Read Privacy Policy</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8E95A2]" />
                </Link>
                <span className="text-xs text-[#6E7480]">
                  We never ask for bank passwords, ATM PINs, or card CVVs.
                </span>
              </div>
            </motion.div>

            {/* Right Column: Concentric Luminous Shield Card (RedSun 00:10-00:11 inspired) */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              custom={0.1}
              variants={revealVariants}
              className="lg:col-span-5"
            >
              <div className="relative bg-[#0B0D11] border border-[#1E212B] rounded-3xl p-8 overflow-hidden min-h-[340px] flex flex-col justify-between">
                {/* Ambient concentric violet-slate rings */}
                <div
                  className="absolute -right-14 -bottom-14 w-72 h-72 rounded-full border border-[#8B85B8]/25 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(139,133,184,0.16) 0%, rgba(11,13,17,0) 70%)'
                  }}
                  aria-hidden="true"
                />
                <div
                  className="absolute -right-6 -bottom-6 w-52 h-52 rounded-full border border-[#8B85B8]/35 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute right-3 bottom-3 w-32 h-32 rounded-full border border-[#CBC7E8]/40 bg-[#12141C] flex items-center justify-center pointer-events-none shadow-2xl"
                  aria-hidden="true"
                >
                  <ShieldCheck className="w-12 h-12 text-[#E5E7EB]" strokeWidth={1.4} />
                </div>

                <div className="relative z-10 space-y-3 max-w-xs">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#141720] border border-[#242836] text-[10.5px] font-medium text-[#A1A7B3]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                    <span>Verified Implementation</span>
                  </div>
                  <h3 className="text-lg font-medium text-[#F4F5F7]">
                    Clean separation between public and private routes
                  </h3>
                  <ul className="space-y-2 text-xs text-[#8E95A2] pt-2">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#34D399] flex-shrink-0" />
                      <span>RLS user-ID isolation on financial tables</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#34D399] flex-shrink-0" />
                      <span>ProtectedRoute guards on all workspace routes</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#34D399] flex-shrink-0" />
                      <span>Local per-tab logout scope</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 6. FAQ ACCORDION SECTION */}
        <section
          id="faq"
          className="py-24 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#08090D] border-t border-[#161922] scroll-mt-16"
        >
          <div className="max-w-3xl mx-auto space-y-10">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={revealVariants}
              className="text-center space-y-2.5"
            >
              <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                FAQ
              </div>
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-[#F4F5F7]">
                Common questions, answered clearly.
              </h2>
            </motion.div>

            <div className="divide-y divide-[#1A1D26] border border-[#1E212B] rounded-2xl bg-[#0B0D11] overflow-hidden">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-[18px] text-left flex items-center justify-between gap-4 hover:bg-[#11131A] transition-colors focus:outline-none focus-visible:bg-[#11131A]"
                    >
                      <span className="text-[14.5px] font-medium text-[#F4F5F7]">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8E95A2] flex-shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#F4F5F7]' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="faq-body"
                          initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 pb-5 text-[13.5px] text-[#8E95A2] leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. FINAL CLOSING CTA CARD (RedSun 00:20-00:22 split closing banner style) */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 border-t border-[#161922]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={revealVariants}
            className="max-w-6xl mx-auto relative bg-[#0B0D11] border border-[#222531] rounded-3xl overflow-hidden"
          >
            {/* Slowly animated ambient muted-violet horizon glow at bottom-left */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? { opacity: 0.4, scale: 1 }
                  : { opacity: [0.3, 0.55, 0.34], scale: [0.96, 1.06, 0.98] }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 9, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }
              }
              className="absolute -left-24 -bottom-24 w-96 h-72 rounded-full blur-[70px] pointer-events-none will-change-transform"
              style={{
                background:
                  'radial-gradient(circle, rgba(120,112,181,0.58) 0%, rgba(11,13,17,0) 70%)'
              }}
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 lg:p-14 relative z-10">
              <div className="lg:col-span-5 space-y-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B85B8]">
                  Start Today
                </div>
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.1] text-[#F4F5F7]">
                  Make Every Rupee Count.
                </h2>
                <p className="text-sm text-[#8E95A2] leading-relaxed">
                  Start building a clearer picture of your financial future with VYNQRO.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7870B5] hover:bg-[#867EC4] border border-[#A29BDA]/40 text-white text-xs sm:text-[13px] font-medium transition-colors shadow-[0_10px_30px_-8px_rgba(120,112,181,0.55)]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBookDemoOpen(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#13161E] hover:bg-[#1A1E29] border border-[#242834] text-[#D1D5DB] hover:text-[#F4F5F7] text-xs sm:text-[13px] font-medium transition-colors"
                  >
                    <span>Book a Demo</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#8E95A2]" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 lg:-mr-10 lg:-mb-10">
                <DashboardPreviewFrame compact={true} />
              </div>
            </div>
          </motion.div>
        </section>
      </main>

      {/* 8. FOOTER (Clean, multi-column, zero e-commerce clutter) */}
      <footer id="about" className="bg-[#060709] border-t border-[#161922] pt-14 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Brand column */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#101218] border border-[#222531] flex items-center justify-center">
                  <VynqroLogoMark className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <div className="text-[13.5px] font-semibold tracking-[0.08em] text-[#F4F5F7]">
                    VYNQRO
                  </div>
                  <div className="text-[11px] text-[#6E7480]">Personal Wealth Management</div>
                </div>
              </div>
              <p className="text-xs text-[#6E7480] leading-relaxed max-w-xs">
                A focused personal wealth platform to organise accounts, track expenses, plan
                budgets, and understand your financial progress.
              </p>
            </div>

            {/* Links Columns */}
            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
              <div className="space-y-3">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#646A76]">
                  Product
                </div>
                <ul className="space-y-2 text-[#8E95A2]">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('features')}
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      Features
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('how-it-works')}
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      How It Works
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('security')}
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      Security
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq')}
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      FAQ
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#646A76]">
                  Company
                </div>
                <ul className="space-y-2 text-[#8E95A2]">
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('how-it-works')}
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      About
                    </button>
                  </li>
                  <li>
                    <a
                      href="mailto:support@vynqro.app"
                      className="hover:text-[#F4F5F7] transition-colors"
                    >
                      Contact
                    </a>
                  </li>
                  <li>
                    <Link to="/login" className="hover:text-[#F4F5F7] transition-colors">
                      Login
                    </Link>
                  </li>
                  <li>
                    <Link to="/signup" className="hover:text-[#F4F5F7] transition-colors">
                      Get Started
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[#646A76]">
                  Legal
                </div>
                <ul className="space-y-2 text-[#8E95A2]">
                  <li>
                    <Link to="/privacy" className="hover:text-[#F4F5F7] transition-colors">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms" className="hover:text-[#F4F5F7] transition-colors">
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-[#141720] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] text-[#5F6672]">
            <span>© {new Date().getFullYear()} VYNQRO. All rights reserved.</span>
            <span>Personal Wealth Management · INR ₹</span>
          </div>
        </div>
      </footer>

      {/* Book a Demo Modal */}
      <BookDemoModal isOpen={bookDemoOpen} onClose={() => setBookDemoOpen(false)} />
    </div>
  );
};

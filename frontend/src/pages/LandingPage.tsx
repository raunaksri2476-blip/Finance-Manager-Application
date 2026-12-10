import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowLeftRight,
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
  X
} from 'lucide-react';
import { VynqroLogoMark } from '../components/Layout/Sidebar';
import { DashboardPreviewFrame } from '../components/Landing/DashboardPreviewFrame';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Wallet,
    title: 'Account Management',
    description:
      'Organise savings, checking, credit cards, cash wallets, and investment accounts with clear balances in Indian Rupees (₹).'
  },
  {
    icon: ArrowLeftRight,
    title: 'Transaction Tracking',
    description:
      'Record income and expenses with automatic account balance updates, category tagging, search, and date filtering.'
  },
  {
    icon: PieChart,
    title: 'Budget Management',
    description:
      'Define monthly category limits and monitor utilisation with clear healthy, warning, and exceeded indicators.'
  },
  {
    icon: Target,
    title: 'Savings Goals',
    description:
      'Create target milestones with deadlines, deposit funds directly toward each goal, and track completion progress.'
  },
  {
    icon: BarChart2,
    title: 'Financial Analytics',
    description:
      'Inspect net worth trajectories, asset distribution, and cashflow performance across selectable timeframes.'
  },
  {
    icon: LayoutGrid,
    title: 'Wealth Overview',
    description:
      'Review your net worth, sortable portfolio holdings, recent ledger activity, and budgets in one structured workspace.'
  }
];

const STEPS = [
  {
    num: '01',
    title: 'Create your account',
    description:
      'Sign up with your email and complete the guided first-login setup wizard to initialise your workspace preferences.'
  },
  {
    num: '02',
    title: 'Organise your finances',
    description:
      'Add your bank, cash, credit, or investment accounts, configure monthly category budgets, and set personal savings goals.'
  },
  {
    num: '03',
    title: 'Track and understand your money',
    description:
      'Log daily inflows and outflows, review wealth charts and allocation breakdowns, and export spending limit reports.'
  }
];

const SECURITY_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Row-Level Data Isolation',
    description:
      'PostgreSQL Row Level Security (RLS) policies scope accounts, transactions, budgets, and goals to the authenticated user ID.'
  },
  {
    icon: Lock,
    title: 'Protected Financial Routes',
    description:
      'All private financial screens require an authenticated session. Public visitors cannot access personal account records.'
  },
  {
    icon: Layers,
    title: 'Per-Tab Session Isolation',
    description:
      'Browser sessions are isolated per tab with local sign-out scope so ending one session does not unexpectedly end another.'
  },
  {
    icon: KeyRound,
    title: 'Encrypted Transport & Hashed Passwords',
    description:
      'Application traffic runs over HTTPS, and server-side user passwords are salted and hashed rather than stored in plaintext.'
  }
];

const FAQ_ITEMS = [
  {
    question: 'What is VYNQRO?',
    answer:
      'VYNQRO is a personal wealth management web application designed to help you organise accounts, log transactions, plan monthly budgets, track savings goals, and review financial analytics in one calm dark workspace.'
  },
  {
    question: 'How does it work?',
    answer:
      'After creating an account, a 5-step setup wizard helps you add your first account and currency preference. From there, every income or expense you record automatically updates your account balance, budget usage, and dashboard charts.'
  },
  {
    question: 'Is my financial information private?',
    answer:
      'Yes. Your financial records are scoped to your authenticated account using Row Level Security policies in the database, and private dashboard routes are protected behind authentication. You can review full details in our Privacy Policy.'
  },
  {
    question: 'Can I track multiple accounts?',
    answer:
      'Yes. You can create and manage multiple Savings, Checking, Investment, Cash, and Credit Card accounts, view per-account transaction history, and see your combined net worth and portfolio allocation on the dashboard.'
  },
  {
    question: 'Is VYNQRO free?',
    answer:
      'Yes. VYNQRO is currently free to use for personal wealth tracking, budgeting, goal planning, and financial reporting.'
  }
];

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F4F5F7] font-sans antialiased">
      {/* 1. NAVIGATION */}
      <header className="sticky top-0 z-40 h-16 bg-[#08090B]/90 backdrop-blur-md border-b border-[#1A1D23]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] rounded-lg"
          >
            <div className="w-8 h-8 rounded-lg bg-[#12141A] border border-[#242832] flex items-center justify-center flex-shrink-0">
              <VynqroLogoMark className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[14px] font-semibold tracking-[0.06em] text-[#F4F5F7] leading-tight">
                VYNQRO
              </div>
              <div className="text-[10.5px] text-[#6E7480] leading-tight hidden sm:block">
                Personal Wealth Management
              </div>
            </div>
          </Link>

          {/* Center Links (Desktop) */}
          <nav aria-label="Landing sections" className="hidden md:flex items-center gap-7 text-[13px] text-[#8E95A2]">
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:text-[#F4F5F7]"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:text-[#F4F5F7]"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('security')}
              className="hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:text-[#F4F5F7]"
            >
              Security
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:text-[#F4F5F7] transition-colors focus:outline-none focus-visible:text-[#F4F5F7]"
            >
              FAQ
            </button>
          </nav>

          {/* Right Auth Actions */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4F5F7] hover:bg-white text-[#08090B] text-xs font-semibold transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-[13px] font-medium text-[#A1A7B3] hover:text-[#F4F5F7] transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F4F5F7] hover:bg-white text-[#08090B] text-xs font-semibold transition-colors"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileNavOpen}
            className="md:hidden w-9 h-9 rounded-lg bg-[#101114] border border-[#22252B] text-[#A1A7B3] hover:text-[#F4F5F7] flex items-center justify-center"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <div className="md:hidden bg-[#101114] border-b border-[#22252B] px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-1 text-sm text-[#A1A7B3]">
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="text-left px-3 py-2 rounded-lg hover:bg-[#161920] hover:text-[#F4F5F7]"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('how-it-works')}
                className="text-left px-3 py-2 rounded-lg hover:bg-[#161920] hover:text-[#F4F5F7]"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('security')}
                className="text-left px-3 py-2 rounded-lg hover:bg-[#161920] hover:text-[#F4F5F7]"
              >
                Security
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('faq')}
                className="text-left px-3 py-2 rounded-lg hover:bg-[#161920] hover:text-[#F4F5F7]"
              >
                FAQ
              </button>
            </div>
            <div className="pt-3 border-t border-[#1E2128] flex items-center gap-2.5">
              {user ? (
                <Link
                  to="/dashboard"
                  className="flex-1 text-center py-2.5 rounded-lg bg-[#F4F5F7] text-[#08090B] text-xs font-semibold"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 rounded-lg bg-[#161920] border border-[#242832] text-[#F4F5F7] text-xs font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="flex-1 text-center py-2.5 rounded-lg bg-[#F4F5F7] text-[#08090B] text-xs font-semibold"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 2. HERO SECTION */}
        <section
          className="relative border-b border-[#1A1D23] pt-16 sm:pt-24 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-8"
          style={{
            backgroundImage:
              'radial-gradient(60% 35% at 50% 0%, rgba(139, 133, 184, 0.10) 0%, rgba(8, 9, 11, 0) 100%)'
          }}
        >
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101114] border border-[#22252B] text-[11px] font-medium text-[#A1A7B3]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8B85B8]" />
                <span>VYNQRO · Personal Wealth Management</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-medium tracking-[-0.035em] leading-[1.08] text-[#F4F5F7]">
                Take control of your financial future.
              </h1>

              <p className="text-sm sm:text-base text-[#8E95A2] leading-relaxed max-w-xl mx-auto">
                VYNQRO brings your accounts, daily transactions, category budgets, savings goals, and
                wealth analytics into a single, disciplined workspace built for clarity.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to={user ? '/dashboard' : '/signup'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4F5F7] hover:bg-white text-[#08090B] text-xs sm:text-[13px] font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B85B8]"
                >
                  <span>{user ? 'Go to Dashboard' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => scrollToSection('features')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#101114] hover:bg-[#161920] border border-[#22252B] text-[#D1D5DB] hover:text-[#F4F5F7] text-xs sm:text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B5563]"
                >
                  <span>Explore Features</span>
                </button>
              </div>
            </div>

            {/* Hero Dashboard Preview */}
            <div className="max-w-5xl mx-auto">
              <DashboardPreviewFrame interactive={false} />
            </div>
          </div>
        </section>

        {/* 3. FEATURES SECTION */}
        <section id="features" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#1A1D23]">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="max-w-xl space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
                Core Capabilities
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F5F7]">
                Everything needed to organise personal wealth.
              </h2>
              <p className="text-sm text-[#8E95A2] leading-relaxed">
                Focused tools for daily money management and long-term visibility—without clutter or
                distractions.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FEATURES.map((feat) => {
                const FeatIcon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="bg-[#0D0F12] border border-[#22252B] hover:border-[#2E333D] rounded-2xl p-6 space-y-3.5 transition-colors duration-150"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#14171D] border border-[#22262E] flex items-center justify-center text-[#A1A7B3]">
                      <FeatIcon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <h3 className="text-[15px] font-medium text-[#F4F5F7] tracking-[-0.01em]">
                      {feat.title}
                    </h3>
                    <p className="text-[13px] text-[#8E95A2] leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. DASHBOARD SHOWCASE */}
        <section
          id="showcase"
          className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0C0F] border-b border-[#1A1D23]"
        >
          <div className="max-w-6xl mx-auto space-y-8">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
                Workspace Showcase
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F5F7]">
                Designed for high-clarity financial review.
              </h2>
              <p className="text-sm text-[#8E95A2] leading-relaxed">
                Switch between views below to see how VYNQRO structures your net worth, holdings
                allocation, category budgets, and savings goals once you sign in.
              </p>
            </div>

            <DashboardPreviewFrame interactive={true} />
          </div>
        </section>

        {/* 5. HOW IT WORKS */}
        <section id="how-it-works" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#1A1D23]">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="max-w-xl space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
                Workflow
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F5F7]">
                How VYNQRO works.
              </h2>
              <p className="text-sm text-[#8E95A2] leading-relaxed">
                Move from scattered balances to a structured overview in three straightforward steps.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-6 space-y-4"
                >
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#14171D] border border-[#242832] text-xs font-mono font-medium text-[#A1A7B3]">
                    {step.num}
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-medium text-[#F4F5F7]">{step.title}</h3>
                    <p className="text-[13px] text-[#8E95A2] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. SECURITY & PRIVACY */}
        <section
          id="security"
          className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0C0F] border-b border-[#1A1D23]"
        >
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl space-y-2.5">
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
                  Security & Privacy
                </div>
                <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F5F7]">
                  Built around account isolation and data privacy.
                </h2>
                <p className="text-sm text-[#8E95A2] leading-relaxed">
                  VYNQRO separates public marketing pages from authenticated financial views and
                  enforces database-level user isolation on your records.
                </p>
              </div>

              <Link
                to="/privacy"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101114] hover:bg-[#161920] border border-[#22252B] text-xs font-medium text-[#D1D5DB] hover:text-[#F4F5F7] transition-colors self-start md:self-auto"
              >
                <span>Read Privacy Policy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {SECURITY_ITEMS.map((item) => {
                const SecIcon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-6 flex items-start gap-4"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#14171D] border border-[#22262E] flex items-center justify-center text-[#A1A7B3] flex-shrink-0">
                      <SecIcon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-[14.5px] font-medium text-[#F4F5F7]">{item.title}</h3>
                      <p className="text-[13px] text-[#8E95A2] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. FAQ SECTION */}
        <section id="faq" className="py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-[#1A1D23]">
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="space-y-2.5 text-center">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B85B8]">
                FAQ
              </div>
              <h2 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-[#F4F5F7]">
                Frequently asked questions.
              </h2>
            </div>

            <div className="divide-y divide-[#1A1D23] border border-[#22252B] rounded-2xl bg-[#0D0F12] overflow-hidden">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#111419] transition-colors focus:outline-none focus-visible:bg-[#111419]"
                    >
                      <span className="text-[14px] font-medium text-[#F4F5F7]">{faq.question}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8E95A2] flex-shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#F4F5F7]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-[13px] text-[#8E95A2] leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Final CTA Panel */}
            <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-8 text-center space-y-4">
              <h3 className="text-xl font-medium text-[#F4F5F7] tracking-[-0.02em]">
                Ready to structure your personal finances?
              </h3>
              <p className="text-xs sm:text-sm text-[#8E95A2] max-w-md mx-auto">
                Create your VYNQRO account and start tracking accounts, budgets, and goals today.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  to={user ? '/dashboard' : '/signup'}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F4F5F7] hover:bg-white text-[#08090B] text-xs font-semibold transition-colors"
                >
                  <span>{user ? 'Open Dashboard' : 'Get Started'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                {!user && (
                  <Link
                    to="/login"
                    className="px-5 py-2.5 rounded-lg bg-[#14171D] hover:bg-[#1B1F27] border border-[#242832] text-[#D1D5DB] text-xs font-medium transition-colors"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. FOOTER */}
      <footer className="bg-[#08090B] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#101114] border border-[#22252B] flex items-center justify-center">
              <VynqroLogoMark className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="text-[13px] font-semibold tracking-[0.06em] text-[#F4F5F7]">
                VYNQRO
              </div>
              <div className="text-[11px] text-[#6E7480]">Personal Wealth Management</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[12.5px] text-[#8E95A2]">
            <Link to="/privacy" className="hover:text-[#F4F5F7] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#F4F5F7] transition-colors">
              Terms of Service
            </Link>
            <a
              href="mailto:support@vynqro.app"
              className="hover:text-[#F4F5F7] transition-colors"
            >
              Contact
            </a>
            <Link to="/login" className="hover:text-[#F4F5F7] transition-colors">
              Login
            </Link>
          </div>

          <div className="text-[11.5px] text-[#5F6672]">
            © {new Date().getFullYear()} VYNQRO. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

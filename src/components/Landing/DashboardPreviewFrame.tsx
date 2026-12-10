import React, { useState } from 'react';
import {
  LayoutGrid,
  Briefcase,
  Wallet,
  ArrowLeftRight,
  PieChart,
  Target,
  BarChart2,
  Settings,
  Home,
  Search,
  Bell,
  TrendingUp,
  PiggyBank,
  ArrowDownRight,
  Landmark,
  CreditCard
} from 'lucide-react';
import { VynqroLogoMark } from '../Layout/Sidebar';

type ShowcaseTab = 'overview' | 'holdings' | 'planning';

interface DashboardPreviewFrameProps {
  interactive?: boolean;
}

export const DashboardPreviewFrame: React.FC<DashboardPreviewFrameProps> = ({
  interactive = false
}) => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('overview');

  return (
    <div className="space-y-4">
      {interactive && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Workspace preview views"
            className="inline-flex items-center bg-[#0D0F12] border border-[#22252B] rounded-xl p-1"
          >
            {(
              [
                { id: 'overview', label: 'Wealth Overview' },
                { id: 'holdings', label: 'Portfolio Ledger' },
                { id: 'planning', label: 'Budgets & Goals' }
              ] as Array<{ id: ShowcaseTab; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] ${
                  activeTab === tab.id
                    ? 'bg-[#1B1F27] text-[#F4F5F7]'
                    : 'text-[#8E95A2] hover:text-[#F4F5F7]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-[#6E7480]">
            Illustrative workspace preview · Sample layout only
          </span>
        </div>
      )}

      {/* Faithful Browser / Application Shell Preview */}
      <div className="rounded-2xl border border-[#22252B] bg-[#08090B] overflow-hidden shadow-2xl">
        {/* Top subtle window bar */}
        <div className="h-9 bg-[#0D0F12] border-b border-[#1A1D23] px-4 flex items-center justify-between">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#242832]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#242832]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#242832]" />
          </div>
          <div className="text-[10.5px] text-[#6E7480] font-mono">
            vynqro · /dashboard
          </div>
          <span className="text-[10px] text-[#646A76] px-2 py-0.5 rounded bg-[#14171D] border border-[#22252B]">
            Sample Preview
          </span>
        </div>

        <div className="flex min-h-[420px]">
          {/* Left Charcoal Sidebar Preview */}
          <div className="hidden md:flex w-52 bg-[#101114] border-r border-[#1A1D23] flex-col p-4 select-none flex-shrink-0">
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#1A1D23]">
              <div className="w-7 h-7 rounded-lg bg-[#16181E] border border-[#242832] flex items-center justify-center">
                <VynqroLogoMark className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[12px] font-semibold tracking-[0.05em] text-[#F4F5F7]">
                  VYNQRO
                </div>
                <div className="text-[9.5px] text-[#6E7480]">Personal Wealth</div>
              </div>
            </div>

            <div className="py-3.5 border-b border-[#1A1D23]">
              <div className="text-[14px] font-medium text-[#F4F5F7] leading-tight">
                Welcome Back,
                <br />
                Member
              </div>
              <div className="text-[9.5px] text-[#646A76] mt-1">Workspace synced</div>
            </div>

            <div className="py-3 space-y-3 text-[11px]">
              <div className="space-y-1">
                <div className="text-[9.5px] text-[#5F6672] px-2">Overview</div>
                <div className="vynqro-nav-active rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[#F4F5F7]">
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-3.5 h-3.5" /> Dashboard
                  </span>
                  <span className="w-[2px] h-3 rounded-full bg-[#E5E7EB]" />
                </div>
              </div>

              <div className="space-y-1 text-[#767D8A]">
                <div className="text-[9.5px] text-[#5F6672] px-2">Account</div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5" /> Portfolio
                </div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <Wallet className="w-3.5 h-3.5" /> Accounts
                </div>
              </div>

              <div className="space-y-1 text-[#767D8A]">
                <div className="text-[9.5px] text-[#5F6672] px-2">Activity</div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Transactions
                </div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <PieChart className="w-3.5 h-3.5" /> Budgets
                </div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <Target className="w-3.5 h-3.5" /> Goals
                </div>
              </div>

              <div className="space-y-1 text-[#767D8A]">
                <div className="text-[9.5px] text-[#5F6672] px-2">Insights</div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <BarChart2 className="w-3.5 h-3.5" /> Analytics
                </div>
                <div className="px-2.5 py-1 flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5" /> Settings
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Content Preview */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#08090B]">
            {/* Mini Header */}
            <div className="h-11 border-b border-[#1A1D23] px-4 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-[#8E95A2]">
                <Home className="w-3.5 h-3.5" />
                <span>Overview</span>
                <span className="text-[#3A3F4B]">/</span>
                <span className="text-[#F4F5F7] font-medium">
                  {activeTab === 'overview'
                    ? 'Dashboard'
                    : activeTab === 'holdings'
                    ? 'Portfolio Ledger'
                    : 'Budgets & Goals'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0E1014] border border-[#22252B] text-[#646A76] text-[10.5px]">
                  <Search className="w-3 h-3" />
                  <span>Search...</span>
                </div>
                <div className="w-6 h-6 rounded-md bg-[#0E1014] border border-[#22252B] flex items-center justify-center text-[#8E95A2]">
                  <Bell className="w-3 h-3" />
                </div>
              </div>
            </div>

            {/* Mini Account Ticker */}
            <div className="border-b border-[#1A1D23] px-4 py-1.5 flex items-center gap-4 text-[10px] text-[#6E7480] overflow-x-auto whitespace-nowrap">
              <span>
                SAVINGS/INR <strong className="text-[#D1D5DB] font-financial ml-1">₹—</strong>
              </span>
              <span className="h-2.5 w-px bg-[#1E2128]" />
              <span>
                CHECKING/INR <strong className="text-[#D1D5DB] font-financial ml-1">₹—</strong>
              </span>
              <span className="h-2.5 w-px bg-[#1E2128]" />
              <span>
                INVESTMENTS/INR <strong className="text-[#D1D5DB] font-financial ml-1">₹—</strong>
              </span>
              <span className="h-2.5 w-px bg-[#1E2128]" />
              <span className="text-[#34D399]">Synced to your accounts</span>
            </div>

            {/* Main Preview Canvas */}
            <div className="p-4 sm:p-5 space-y-4 flex-1">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="text-[10px] text-[#6E7480] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#9CA3AF]" />
                    <span>Structured Wealth Workspace</span>
                  </div>
                  <div className="text-[19px] font-medium text-[#F4F5F7] tracking-[-0.02em]">
                    Your Wealth <span className="text-[#8E95A2]">Overview</span>
                  </div>
                </div>
                <div className="inline-flex items-center bg-[#0D0F12] border border-[#22252B] rounded-md p-0.5 text-[10px]">
                  {['7D', '1M', '3M', '1Y', 'ALL'].map((tf, i) => (
                    <span
                      key={tf}
                      className={`px-2 py-0.5 rounded ${
                        i === 4 ? 'bg-[#1D212A] text-[#F4F5F7]' : 'text-[#6E7480]'
                      }`}
                    >
                      {tf}
                    </span>
                  ))}
                </div>
              </div>

              {activeTab === 'overview' && (
                <>
                  {/* 4 Compact Metric Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    {[
                      {
                        code: 'NET/INR',
                        label: 'Total Net Worth',
                        icon: Wallet,
                        accent: '#8B85B8',
                        tag: 'All non-credit accounts',
                        path: 'M2 34 L18 28 L34 30 L50 20 L68 23 L86 12 L104 15 L120 8'
                      },
                      {
                        code: 'INV/INR',
                        label: 'Investments',
                        icon: TrendingUp,
                        accent: '#94A3B8',
                        tag: 'Investment holdings',
                        path: 'M2 32 L22 30 L42 26 L62 24 L82 18 L102 19 L120 14'
                      },
                      {
                        code: 'SAV/INR',
                        label: 'Savings',
                        icon: PiggyBank,
                        accent: '#34D399',
                        tag: 'Inflow minus outflow',
                        path: 'M2 30 L24 27 L46 21 L68 22 L92 15 L120 10'
                      },
                      {
                        code: 'EXP/INR',
                        label: 'Expenses',
                        icon: ArrowDownRight,
                        accent: '#E06C75',
                        tag: 'Categorised spending',
                        path: 'M2 16 L24 22 L48 18 L72 26 L96 24 L120 29'
                      }
                    ].map((card) => {
                      const CardIcon = card.icon;
                      return (
                        <div
                          key={card.code}
                          className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-3 space-y-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-md bg-[#14171D] border border-[#22252B] flex items-center justify-center text-[#8E95A2]">
                              <CardIcon className="w-3 h-3" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[9px] text-[#646A76] uppercase">{card.code}</div>
                              <div className="text-[11px] font-medium text-[#F4F5F7] truncate">
                                {card.label}
                              </div>
                            </div>
                          </div>

                          <div className="relative pl-2.5">
                            <span
                              className="absolute left-0 top-0.5 bottom-0.5 w-[2px] rounded-full"
                              style={{ backgroundColor: card.accent }}
                            />
                            <div className="text-[14px] font-semibold text-[#F4F5F7] font-financial">
                              ₹••,•••<span className="text-[#5F6672] text-[11px]">.00</span>
                            </div>
                            <div className="text-[9.5px] text-[#6E7480] truncate">{card.tag}</div>
                          </div>

                          <svg
                            viewBox="0 0 122 38"
                            className="w-full h-7 overflow-visible"
                            aria-hidden="true"
                          >
                            <path
                              d={card.path}
                              fill="none"
                              stroke={card.accent}
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </div>
                      );
                    })}
                  </div>

                  {/* Charts Preview Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2 bg-[#0D0F12] border border-[#22252B] rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-[9.5px] text-[#6E7480]">Wealth Trajectory</div>
                          <div className="text-[12px] font-medium text-[#F4F5F7]">Net Worth Trend</div>
                        </div>
                        <span className="text-[9.5px] text-[#8E95A2] px-1.5 py-0.5 rounded bg-[#14171D] border border-[#22252B]">
                          INR ₹
                        </span>
                      </div>
                      <svg viewBox="0 0 420 110" className="w-full h-24" aria-hidden="true">
                        <defs>
                          <linearGradient id="previewAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B85B8" stopOpacity="0.18" />
                            <stop offset="100%" stopColor="#8B85B8" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <line x1="0" y1="25" x2="420" y2="25" stroke="#1A1D23" strokeDasharray="3 3" />
                        <line x1="0" y1="55" x2="420" y2="55" stroke="#1A1D23" strokeDasharray="3 3" />
                        <line x1="0" y1="85" x2="420" y2="85" stroke="#1A1D23" strokeDasharray="3 3" />
                        <path
                          d="M0 84 L55 72 L110 76 L175 56 L235 60 L300 36 L360 40 L420 22 L420 110 L0 110 Z"
                          fill="url(#previewAreaGrad)"
                        />
                        <path
                          d="M0 84 L55 72 L110 76 L175 56 L235 60 L300 36 L360 40 L420 22"
                          fill="none"
                          stroke="#94A3B8"
                          strokeWidth="1.6"
                        />
                        <circle cx="300" cy="36" r="3" fill="#F4F5F7" stroke="#8B85B8" strokeWidth="1.5" />
                      </svg>
                    </div>

                    <div className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-3.5 flex flex-col justify-between">
                      <div>
                        <div className="text-[9.5px] text-[#6E7480]">Asset Distribution</div>
                        <div className="text-[12px] font-medium text-[#F4F5F7]">
                          Portfolio Allocation
                        </div>
                      </div>
                      <div className="flex items-center justify-center py-2">
                        <svg viewBox="0 0 100 100" className="w-20 h-20" aria-hidden="true">
                          <circle cx="50" cy="50" r="36" fill="none" stroke="#1A1D23" strokeWidth="10" />
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            fill="none"
                            stroke="#8B85B8"
                            strokeWidth="10"
                            strokeDasharray="110 226"
                            strokeDashoffset="0"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            fill="none"
                            stroke="#64748B"
                            strokeWidth="10"
                            strokeDasharray="65 226"
                            strokeDashoffset="-114"
                          />
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            fill="none"
                            stroke="#34D399"
                            strokeWidth="10"
                            strokeDasharray="44 226"
                            strokeDashoffset="-183"
                          />
                        </svg>
                      </div>
                      <div className="flex items-center justify-between text-[9.5px] text-[#8E95A2] pt-2 border-t border-[#1A1D23]">
                        <span>Savings · Checking · Invest</span>
                        <span className="text-[#F4F5F7]">100%</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'holdings' && (
                <div className="bg-[#0D0F12] border border-[#22252B] rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#1A1D23] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#F4F5F7]">Portfolio Overview</span>
                    <span className="text-[10px] text-[#6E7480]">Sortable by Value & Allocation</span>
                  </div>
                  <div className="divide-y divide-[#1A1D23] text-[11px]">
                    {[
                      { name: 'Primary Savings Account', type: 'SAVINGS', icon: PiggyBank, alloc: '52%' },
                      { name: 'Salary Checking Account', type: 'CHECKING', icon: Landmark, alloc: '28%' },
                      { name: 'Investment Portfolio', type: 'INVEST', icon: TrendingUp, alloc: '14%' },
                      { name: 'Credit Card Account', type: 'CREDIT', icon: CreditCard, alloc: '6%' }
                    ].map((row, idx) => {
                      const RowIcon = row.icon;
                      return (
                        <div key={row.name} className="px-4 py-2.5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[10px] text-[#5F6672] w-4">#{idx + 1}</span>
                            <span className="w-6 h-6 rounded-full bg-[#151820] border border-[#242832] flex items-center justify-center text-[#8E95A2]">
                              <RowIcon className="w-3 h-3" />
                            </span>
                            <span className="text-[#F4F5F7] font-medium truncate">{row.name}</span>
                            <span className="text-[9.5px] text-[#646A76] hidden sm:inline">{row.type}</span>
                          </div>
                          <div className="flex items-center gap-4 font-financial text-[#A1A7B3]">
                            <span>₹••,•••</span>
                            <span className="w-9 text-right text-[#F4F5F7]">{row.alloc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'planning' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-4 space-y-3">
                    <div className="text-xs font-medium text-[#F4F5F7]">Category Budgets</div>
                    {[
                      { cat: 'Food & Dining', pct: 48, bar: 'bg-[#34D399]' },
                      { cat: 'Utilities & Bills', pct: 64, bar: 'bg-[#34D399]' },
                      { cat: 'Shopping', pct: 82, bar: 'bg-[#D97706]' }
                    ].map((b) => (
                      <div key={b.cat} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#D1D5DB]">{b.cat}</span>
                          <span className="text-[#8E95A2] font-financial">{b.pct}% used</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#181B22] overflow-hidden">
                          <div className={`h-full rounded-full ${b.bar}`} style={{ width: `${b.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-[#0D0F12] border border-[#22252B] rounded-xl p-4 space-y-3">
                    <div className="text-xs font-medium text-[#F4F5F7]">Savings Goals</div>
                    {[
                      { name: 'Emergency Reserve', pct: 62 },
                      { name: 'Equipment Upgrade', pct: 44 },
                      { name: 'Annual Travel Fund', pct: 35 }
                    ].map((g) => (
                      <div key={g.name} className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#D1D5DB]">{g.name}</span>
                          <span className="text-[#8E95A2] font-financial">{g.pct}%</span>
                        </div>
                        <div className="h-1.5 rounded-full bg-[#181B22] overflow-hidden">
                          <div className="h-full rounded-full bg-[#8B85B8]" style={{ width: `${g.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

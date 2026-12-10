import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAppNavigate, useAppPath } from '../context/DemoModeContext';
import { DesktopLayout } from '../components/Layout/DesktopLayout';
import { WealthMetricCard, SparklinePoint } from '../components/Dashboard/WealthMetricCard';
import {
  NetWorthTrendChart,
  PortfolioAllocationChart,
  PortfolioPerformanceChart,
  AllocationSlice,
  PerformancePoint,
  WealthTrendPoint
} from '../components/Dashboard/WealthCharts';
import { PortfolioHoldingsTable } from '../components/Dashboard/PortfolioHoldingsTable';
import { TransactionModal } from '../components/modals/TransactionModal';
import { AccountModal } from '../components/modals/AccountModal';
import { BudgetModal } from '../components/modals/BudgetModal';
import { GoalModal } from '../components/modals/GoalModal';
import { OnboardingWizard } from '../components/Onboarding/OnboardingWizard';
import { useFinance } from '../context/FinanceContext';
import { useAuth } from '../context/AuthContext';
import { formatINR, formatDate } from '../utils/formatters';
import {
  Wallet,
  TrendingUp,
  PiggyBank,
  ArrowDownRight,
  Plus,
  ArrowRight,
  PieChart,
  Target,
  ArrowUpRight
} from 'lucide-react';

type TimeframeKey = '7D' | '1M' | '3M' | '1Y' | 'ALL';

const TIMEFRAMES: Array<{ key: TimeframeKey; label: string; days: number | null }> = [
  { key: '7D', label: '7D', days: 7 },
  { key: '1M', label: '1M', days: 30 },
  { key: '3M', label: '3M', days: 90 },
  { key: '1Y', label: '1Y', days: 365 },
  { key: 'ALL', label: 'ALL', days: null }
];

const ALLOCATION_COLORS: Record<string, string> = {
  Savings: '#8B85B8',
  Checking: '#64748B',
  Investment: '#34D399',
  Cash: '#94A3B8',
  Credit: '#475569'
};

export const DashboardPage: React.FC = () => {
  const navigate = useAppNavigate();
  const toApp = useAppPath();
  const { profile } = useAuth();
  const { accounts, transactions, budgets, goals, summary, loading } = useFinance();

  const [timeframe, setTimeframe] = useState<TimeframeKey>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lastUpdated] = useState<Date>(() => new Date());

  // Existing Modal Controls (all preserved)
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [isAddAccOpen, setIsAddAccOpen] = useState(false);
  const [isAddBudgetOpen, setIsAddBudgetOpen] = useState(false);
  const [isAddGoalOpen, setIsAddGoalOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(!profile?.hasCompletedOnboarding);

  const selectedTimeframeMeta = TIMEFRAMES.find((t) => t.key === timeframe) || TIMEFRAMES[4];

  // Filter real transactions by selected timeframe (anchored to latest tx or today so real data always renders accurately)
  const filteredTransactions = useMemo(() => {
    if (!transactions || transactions.length === 0) return [];
    const days = selectedTimeframeMeta.days;
    if (days === null) return transactions;

    const nowMs = Date.now();
    const cutoffMs = nowMs - days * 24 * 60 * 60 * 1000;

    return transactions.filter((tx) => {
      const t = new Date(tx.date).getTime();
      return !isNaN(t) && t >= cutoffMs;
    });
  }, [transactions, selectedTimeframeMeta]);

  // Core Wealth Metrics (100% real data, zero hardcoded percentages)
  const metrics = useMemo(() => {
    const netWorth = accounts.reduce(
      (sum, a) => sum + (a.type === 'credit' ? 0 : Number(a.balance) || 0),
      0
    );

    const investmentAccountsTotal = accounts
      .filter((a) => a.type === 'investment')
      .reduce((sum, a) => sum + (Number(a.balance) || 0), 0);

    const investmentTxTotal = filteredTransactions
      .filter((t) => t.category.toLowerCase() === 'investment')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const investments = investmentAccountsTotal > 0 ? investmentAccountsTotal : investmentTxTotal;

    const periodIncome = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const periodExpenses = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const savings = periodIncome - periodExpenses;
    const netChangeBase = Math.max(1, netWorth - savings);
    const netWorthDeltaPct =
      filteredTransactions.length > 0 && netWorth > 0 ? (savings / netChangeBase) * 100 : null;

    const savingsRatePct = periodIncome > 0 ? (savings / periodIncome) * 100 : null;
    const expenseRatioPct = periodIncome > 0 ? (periodExpenses / periodIncome) * 100 : null;

    const investmentSharePct =
      netWorth > 0 && investments > 0 ? (investments / netWorth) * 100 : null;

    return {
      netWorth,
      investments,
      savings,
      expenses: periodExpenses,
      income: periodIncome,
      netWorthDeltaPct,
      investmentSharePct,
      savingsRatePct,
      expenseRatioPct
    };
  }, [accounts, filteredTransactions]);

  // Real Chronological Net Worth Trend & Sparklines derived strictly from dated transactions
  const { netWorthTrend, netWorthSpark, savingsSpark, expenseSpark, investmentSpark } = useMemo(() => {
    const dated = filteredTransactions
      .map((t) => ({ tx: t, ts: new Date(t.date).getTime() }))
      .filter((item) => !isNaN(item.ts))
      .sort((a, b) => a.ts - b.ts);

    if (dated.length === 0) {
      return {
        netWorthTrend: [] as WealthTrendPoint[],
        netWorthSpark: [] as SparklinePoint[],
        savingsSpark: [] as SparklinePoint[],
        expenseSpark: [] as SparklinePoint[],
        investmentSpark: [] as SparklinePoint[]
      };
    }

    // Group by calendar day
    const dayMap = new Map<
      string,
      { ts: number; dateLabel: string; income: number; expense: number; investment: number }
    >();

    dated.forEach(({ tx, ts }) => {
      const key = tx.date.slice(0, 10);
      if (!dayMap.has(key)) {
        const d = new Date(ts);
        dayMap.set(key, {
          ts,
          dateLabel: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          income: 0,
          expense: 0,
          investment: 0
        });
      }
      const entry = dayMap.get(key)!;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') entry.income += amt;
      else entry.expense += amt;
      if (tx.category.toLowerCase() === 'investment') entry.investment += amt;
    });

    const daysSorted = Array.from(dayMap.values()).sort((a, b) => a.ts - b.ts);

    // Reconstruct running net worth ending at current real netWorth
    const totalPeriodNet = daysSorted.reduce((s, d) => s + (d.income - d.expense), 0);
    let runningNW = metrics.netWorth - totalPeriodNet;
    let runningSavings = 0;
    let runningExpenses = 0;
    let runningInvestments = 0;

    const nwTrend: WealthTrendPoint[] = [];
    const nwSpark: SparklinePoint[] = [];
    const savSpark: SparklinePoint[] = [];
    const expSpark: SparklinePoint[] = [];
    const invSpark: SparklinePoint[] = [];

    daysSorted.forEach((d) => {
      runningNW += d.income - d.expense;
      runningSavings += d.income - d.expense;
      runningExpenses += d.expense;
      runningInvestments += d.investment;

      nwTrend.push({ dateLabel: d.dateLabel, netWorth: runningNW });
      nwSpark.push({ label: d.dateLabel, value: runningNW });
      savSpark.push({ label: d.dateLabel, value: runningSavings });
      expSpark.push({ label: d.dateLabel, value: runningExpenses });
      if (d.investment > 0 || runningInvestments > 0) {
        invSpark.push({ label: d.dateLabel, value: runningInvestments });
      }
    });

    return {
      netWorthTrend: nwTrend,
      netWorthSpark: nwSpark,
      savingsSpark: savSpark,
      expenseSpark: expSpark,
      investmentSpark: invSpark
    };
  }, [filteredTransactions, metrics.netWorth]);

  // Real Portfolio Allocation by Account Type
  const { allocationData, totalAllocationValue } = useMemo(() => {
    const groupMap: Record<string, number> = {};
    accounts.forEach((acc) => {
      const val = Math.max(0, Number(acc.balance) || 0);
      if (val <= 0) return;
      const label = acc.type.charAt(0).toUpperCase() + acc.type.slice(1);
      groupMap[label] = (groupMap[label] || 0) + val;
    });

    const total = Object.values(groupMap).reduce((s, v) => s + v, 0);
    const slices: AllocationSlice[] = Object.entries(groupMap)
      .map(([name, value]) => ({
        name,
        value,
        percentage: total > 0 ? (value / total) * 100 : 0,
        color: ALLOCATION_COLORS[name] || '#64748B'
      }))
      .sort((a, b) => b.value - a.value);

    return { allocationData: slices, totalAllocationValue: total };
  }, [accounts]);

  // Real Portfolio Performance grouped by date (for 7D/1M) or month (for 3M/1Y/ALL)
  const performanceData: PerformancePoint[] = useMemo(() => {
    if (filteredTransactions.length === 0) return [];
    const groupByMonth = timeframe === '3M' || timeframe === '1Y' || timeframe === 'ALL';
    const bucketMap = new Map<string, { ts: number; period: string; income: number; expenses: number }>();

    filteredTransactions.forEach((tx) => {
      const d = new Date(tx.date);
      if (isNaN(d.getTime())) return;

      const key = groupByMonth
        ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        : tx.date.slice(0, 10);

      if (!bucketMap.has(key)) {
        bucketMap.set(key, {
          ts: groupByMonth ? new Date(d.getFullYear(), d.getMonth(), 1).getTime() : d.getTime(),
          period: groupByMonth
            ? d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
            : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          income: 0,
          expenses: 0
        });
      }
      const bucket = bucketMap.get(key)!;
      if (tx.type === 'income') bucket.income += Number(tx.amount) || 0;
      else bucket.expenses += Number(tx.amount) || 0;
    });

    return Array.from(bucketMap.values())
      .sort((a, b) => a.ts - b.ts)
      .slice(-8)
      .map((b) => ({
        period: b.period,
        income: b.income,
        expenses: b.expenses,
        net: b.income - b.expenses
      }));
  }, [filteredTransactions, timeframe]);

  // Compact Horizontal Account/Wealth Ticker Strip (real account balances only — no fabricated market indices)
  const tickerStrip = (
    <div className="border-b border-[#1A1D23] bg-[#08090B] px-4 sm:px-6 lg:px-7 py-2 overflow-x-auto">
      <div className="flex items-center gap-5 text-[11.5px] whitespace-nowrap max-w-[1440px] mx-auto">
        {accounts.length === 0 ? (
          <div className="flex items-center gap-2 text-[#6E7480]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4B5563]" />
            <span>Account Feed</span>
            <span className="text-[#3A3F4B]">|</span>
            <span>No linked accounts yet — add an account to view real-time balances</span>
          </div>
        ) : (
          <>
            {accounts.map((acc, idx) => (
              <React.Fragment key={acc.id}>
                <button
                  type="button"
                  onClick={() => navigate('/accounts')}
                  className="inline-flex items-center gap-2 hover:text-[#F4F5F7] transition-colors group"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#64748B] group-hover:bg-[#94A3B8]" />
                  <span className="text-[#8E95A2] font-medium">
                    {acc.name.toUpperCase()}
                    <span className="text-[#5F6672]">/INR</span>
                  </span>
                  <span className="text-[#F4F5F7] font-medium font-financial">
                    {formatINR(acc.balance)}
                  </span>
                </button>
                {idx < accounts.length - 1 && (
                  <span className="h-3 w-px bg-[#1E2128] flex-shrink-0" aria-hidden="true" />
                )}
              </React.Fragment>
            ))}
            <span className="h-3 w-px bg-[#1E2128] flex-shrink-0" aria-hidden="true" />
            <div className="inline-flex items-center gap-2">
              <span className="text-[#6E7480]">SAVINGS RATE</span>
              <span
                className={`font-medium font-financial ${
                  summary.savingsRate >= 0 ? 'text-[#34D399]' : 'text-[#F87171]'
                }`}
              >
                {summary.savingsRate >= 0 ? `+${summary.savingsRate}%` : `${summary.savingsRate}%`}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const formattedLastUpdate = lastUpdated.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <DesktopLayout
      pageTitle="Dashboard"
      breadcrumbGroup="Overview"
      subHeader={tickerStrip}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {/* Main Heading + Last Update + Timeframe Selector + Restrained Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-[11.5px] text-[#8E95A2] mb-1.5">
            <span className="w-2 h-2 rounded-full bg-[#D1D5DB]/80 ring-2 ring-[#2A2E37]" />
            <span>
              Last update: <strong className="text-[#D1D5DB] font-medium">{formattedLastUpdate}</strong>
            </span>
          </div>
          <h1 className="text-[26px] sm:text-[32px] font-medium tracking-[-0.03em] leading-[1.15] text-[#F4F5F7]">
            Your Wealth <span className="text-[#8E95A2]">Overview</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Compact Timeframe Selector */}
          <div
            role="group"
            aria-label="Select chart timeframe"
            className="inline-flex items-center bg-[#0D0F12] border border-[#22252B] rounded-lg p-0.5"
          >
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf.key}
                type="button"
                onClick={() => setTimeframe(tf.key)}
                className={`px-2.5 py-1 rounded-md text-[11.5px] font-medium transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#4B5563] ${
                  timeframe === tf.key
                    ? 'bg-[#1D212A] text-[#F4F5F7]'
                    : 'text-[#6E7480] hover:text-[#D1D5DB]'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsAddTxOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#161920] hover:bg-[#1E222B] border border-[#2A2F3B] text-[12px] font-medium text-[#F4F5F7] transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-[#A1A7B3]" />
            <span>Transaction</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddAccOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D0F12] hover:bg-[#15181F] border border-[#22252B] text-[12px] font-medium text-[#A1A7B3] hover:text-[#F4F5F7] transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Account</span>
          </button>
        </div>
      </div>

      {/* Loading State Indicator */}
      {loading && accounts.length === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-[#0D0F12] border border-[#22252B] animate-pulse"
            />
          ))}
        </div>
      )}

      {/* 4 Primary Compact Financial Cards (Total Net Worth, Investments, Savings, Expenses) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <WealthMetricCard
          code="NET/INR"
          title="Total Net Worth"
          metricLabel="Total Balance"
          amount={metrics.netWorth}
          changePercent={metrics.netWorthDeltaPct}
          changeNote={`${accounts.length} account${accounts.length === 1 ? '' : 's'}`}
          positiveIsGood={true}
          icon={Wallet}
          accentColor="#8B85B8"
          strokeColor="#8B85B8"
          sparklineData={netWorthSpark}
          onActionClick={() => navigate('/accounts')}
          actionTitle="Manage accounts"
        />

        <WealthMetricCard
          code="INV/INR"
          title="Investments"
          metricLabel="Invested Value"
          amount={metrics.investments}
          changePercent={metrics.investmentSharePct}
          changeNote={metrics.investments > 0 ? 'of net worth' : 'Add investment account'}
          positiveIsGood={true}
          icon={TrendingUp}
          accentColor="#64748B"
          strokeColor="#94A3B8"
          sparklineData={investmentSpark}
          onActionClick={() => setIsAddAccOpen(true)}
          actionTitle="Add investment account"
        />

        <WealthMetricCard
          code="SAV/INR"
          title="Savings"
          metricLabel={`Net Savings (${timeframe})`}
          amount={metrics.savings}
          changePercent={metrics.savingsRatePct}
          changeNote="savings rate"
          positiveIsGood={true}
          icon={PiggyBank}
          accentColor="#34D399"
          strokeColor="#34D399"
          sparklineData={savingsSpark}
          onActionClick={() => navigate('/goals')}
          actionTitle="View savings goals"
        />

        <WealthMetricCard
          code="EXP/INR"
          title="Expenses"
          metricLabel={`Total Outflow (${timeframe})`}
          amount={metrics.expenses}
          changePercent={metrics.expenseRatioPct}
          changeNote="of inflow"
          positiveIsGood={false}
          icon={ArrowDownRight}
          accentColor="#E06C75"
          strokeColor="#E06C75"
          sparklineData={expenseSpark}
          onActionClick={() => navigate('/transactions')}
          actionTitle="Inspect expenses"
        />
      </div>

      {/* Primary Charts Row: Net Worth Trend (2 cols) + Portfolio Allocation (1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <NetWorthTrendChart
            data={netWorthTrend}
            timeframeLabel={selectedTimeframeMeta.label}
          />
        </div>
        <div>
          <PortfolioAllocationChart
            data={allocationData}
            totalValue={totalAllocationValue}
          />
        </div>
      </div>

      {/* Portfolio Performance Chart */}
      <PortfolioPerformanceChart
        data={performanceData}
        timeframeLabel={selectedTimeframeMeta.label}
      />

      {/* Sortable Financial Data Table (Portfolio / Holdings Overview) */}
      <PortfolioHoldingsTable
        accounts={accounts}
        transactions={transactions}
        searchQuery={searchQuery}
        onAddAccount={() => setIsAddAccOpen(true)}
        onSelectAccount={() => navigate('/accounts')}
      />

      {/* Compact Secondary Row: Recent Activity + Budgets & Goals Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Transactions */}
        <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[11px] text-[#6E7480]">Ledger Feed</div>
              <h3 className="text-[15px] font-medium text-[#F4F5F7] mt-0.5">Recent Activity</h3>
            </div>
            <Link
              to={toApp('/transactions')}
              className="text-[11.5px] text-[#8E95A2] hover:text-[#F4F5F7] inline-flex items-center gap-1 transition-colors"
            >
              <span>All transactions</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6E7480] border border-dashed border-[#22252B] rounded-xl">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="divide-y divide-[#1A1D23]">
              {transactions.slice(0, 5).map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-[12.5px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                          isIncome
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
                            : 'bg-[#14171D] border-[#22252B] text-[#8E95A2]'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium text-[#F4F5F7] truncate">{tx.title}</div>
                        <div className="text-[11px] text-[#6E7480] truncate">
                          {tx.category} · {formatDate(tx.date)}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-medium font-financial flex-shrink-0 ${
                        isIncome ? 'text-[#34D399]' : 'text-[#D1D5DB]'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Budgets & Goals Compact Snapshot */}
        <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl p-5 flex flex-col justify-between gap-5">
          {/* Active Budgets */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <PieChart className="w-3.5 h-3.5 text-[#8E95A2]" />
                <h3 className="text-[14px] font-medium text-[#F4F5F7]">Budgets</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddBudgetOpen(true)}
                  className="text-[11px] text-[#8E95A2] hover:text-[#F4F5F7] transition-colors"
                >
                  + Add
                </button>
                <Link to={toApp('/budgets')} className="text-[11px] text-[#6E7480] hover:text-[#F4F5F7]">
                  Manage
                </Link>
              </div>
            </div>

            {budgets.length === 0 ? (
              <div className="py-4 text-center text-[11.5px] text-[#6E7480] border border-dashed border-[#22252B] rounded-xl">
                No active budgets configured.
              </div>
            ) : (
              <div className="space-y-3">
                {budgets.slice(0, 3).map((b) => {
                  const pct = b.limitAmount > 0 ? Math.min(100, Math.round((b.spentAmount / b.limitAmount) * 100)) : 0;
                  const barColor =
                    pct >= 100 ? 'bg-[#E06C75]' : pct >= 80 ? 'bg-[#D97706]' : 'bg-[#34D399]';
                  return (
                    <div key={b.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-[#D1D5DB] font-medium">{b.category}</span>
                        <span className="text-[#8E95A2] font-financial">
                          {formatINR(b.spentAmount)} / {formatINR(b.limitAmount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#181B22] rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Goals */}
          <div className="pt-4 border-t border-[#1A1D23]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-3.5 h-3.5 text-[#8E95A2]" />
                <h3 className="text-[14px] font-medium text-[#F4F5F7]">Financial Goals</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddGoalOpen(true)}
                  className="text-[11px] text-[#8E95A2] hover:text-[#F4F5F7] transition-colors"
                >
                  + Add
                </button>
                <Link to={toApp('/goals')} className="text-[11px] text-[#6E7480] hover:text-[#F4F5F7]">
                  View all
                </Link>
              </div>
            </div>

            {goals.length === 0 ? (
              <div className="py-4 text-center text-[11.5px] text-[#6E7480] border border-dashed border-[#22252B] rounded-xl">
                No savings goals defined yet.
              </div>
            ) : (
              <div className="space-y-3">
                {goals.slice(0, 2).map((g) => {
                  const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
                  return (
                    <div key={g.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-[#D1D5DB] font-medium truncate">{g.title}</span>
                        <span className="text-[#8E95A2] font-financial flex-shrink-0">
                          {formatINR(g.currentAmount)} / {formatINR(g.targetAmount)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#181B22] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#8B85B8]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preserved Application Modals */}
      <TransactionModal isOpen={isAddTxOpen} onClose={() => setIsAddTxOpen(false)} />
      <AccountModal isOpen={isAddAccOpen} onClose={() => setIsAddAccOpen(false)} />
      <BudgetModal isOpen={isAddBudgetOpen} onClose={() => setIsAddBudgetOpen(false)} />
      <GoalModal isOpen={isAddGoalOpen} onClose={() => setIsAddGoalOpen(false)} />
      <OnboardingWizard isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />
    </DesktopLayout>
  );
};

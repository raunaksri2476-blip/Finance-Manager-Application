import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChartNoAxesColumn, ChevronLeft, ChevronRight, Download, Printer } from 'lucide-react';
import { CategoryBreakdown } from '../charts/CategoryBreakdown';
import { FlowChart, FlowLegend } from '../charts/FlowChart';
import { api } from '../lib/api';
import { formatMonth, formatPercent, localToday } from '../lib/format';
import { useMoney } from '../lib/money';
import { openForm } from '../lib/overlays';
import { usePeriodReport, useSpendingPlan } from '../lib/queries';
import type { CategoryAmount, PeriodReport } from '../lib/types';
import { InsightList } from '../parts/InsightList';
import { TransactionRow } from '../parts/TransactionRow';
import {
  AnimatedMoney, Button, Card, Delta, EmptyState, ErrorState, HEALTH_COLOR, IconButton, PageHeader, ProgressBar, Segmented, Skeleton, toast
} from '../ui';

type View = 'month' | 'year' | 'plan';

/** Moves "2026-12" or "2026" by a number of periods. */
const shift = (period: 'month' | 'year', value: string, by: number) => {
  if (period === 'year') return String(Number(value) + by);
  const [y, m] = value.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};

const Stat: React.FC<{ label: string; value: string; tone?: string; children?: React.ReactNode; order: number }> = ({ label, value, tone = '', children, order }) => (
  <Card order={order} className="!p-4 md:!p-5">
    <div className="text-[13px] text-mid">{label}</div>
    <div className={`app-num mt-1.5 truncate text-[20px] font-semibold md:text-[23px] ${tone}`}>{value}</div>
    <div className="mt-1.5 min-h-[19px] text-[12.5px] leading-snug text-low">{children}</div>
  </Card>
);

const Changes: React.FC<{ items: CategoryAmount[]; goodWhen: 'up' | 'down'; before?: string }> = ({ items, goodWhen, before }) => {
  const money = useMoney();
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full text-[13.5px]">
        <thead>
          <tr className="text-left text-[12.5px] text-low">
            <th className="pb-2 font-normal">Category</th>
            <th className="pb-2 text-right font-normal">Amount</th>
            {before ? (
              <>
                <th className="pb-2 pl-3 text-right font-normal max-sm:hidden">{before}</th>
                <th className="pb-2 pl-3 text-right font-normal">Change</th>
              </>
            ) : <th className="pb-2 pl-3 text-right font-normal">Transactions</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((c) => (
            <tr key={c.id} className="h-11 border-t border-line">
              <td className="max-w-[150px]">
                <span className="flex items-center gap-2.5"><span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ background: c.color }} /><span className="truncate">{c.name}</span></span>
              </td>
              <td className="app-num text-right font-medium">{money.full(c.amount)}</td>
              {before ? (
                <>
                  <td className="app-num pl-3 text-right text-low max-sm:hidden">{money.full(c.previous)}</td>
                  <td className="pl-3 text-right">{c.change === null ? <span className="text-low">New</span> : <Delta value={c.change} goodWhen={goodWhen} />}</td>
                </>
              ) : <td className="app-num pl-3 text-right text-low">{c.count}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const PeriodView: React.FC<{ report: PeriodReport }> = ({ report: r }) => {
  const money = useMoney();
  const isYear = r.period === 'year';
  const noun = isYear ? 'year' : 'month';
  const compared = r.previousTotals.income + r.previousTotals.expenses > 0;
  const note = r.isPartial ? `on the same days last ${noun}` : `on the ${noun} before`;

  // Without an earlier period there is nothing to compare, and the tables say so by leaving it out.
  const before = compared ? (r.isPartial ? 'Same days before' : 'Before') : undefined;

  if (!r.count) {
    return (
      <Card>
        <EmptyState icon={ChartNoAxesColumn} title={`Nothing recorded for this ${noun}`} action={<Button onClick={() => openForm({ kind: 'transaction' })}>Add a transaction</Button>}>
          {r.firstTransaction ? `Your records begin in ${formatMonth(r.firstTransaction, 'long')}.` : 'Reports fill in as you add transactions.'}
        </EmptyState>
      </Card>
    );
  }
  return (
    <div className="space-y-4 md:space-y-5">
      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Stat order={1} label="Income" value={money.full(r.totals.income)} tone="text-mint">{compared && <Delta value={r.change.income} goodWhen="up" note={note} />}</Stat>
        <Stat order={2} label="Expenses" value={money.full(r.totals.expenses)}>{compared && <Delta value={r.change.expenses} goodWhen="down" note={note} />}</Stat>
        <Stat order={3} label={r.totals.net < 0 ? 'Overspent' : 'Saved'} value={money.full(Math.abs(r.totals.net))} tone={r.totals.net < 0 ? 'text-coral' : ''}>
          {r.totals.income > 0 && `${formatPercent(r.totals.savingsRate)} of income`}
        </Stat>
        <Stat order={4} label="Daily average" value={money.whole(r.averageDailySpend)}>spent across {r.count} {r.count === 1 ? 'transaction' : 'transactions'}</Stat>
      </div>

      <Card order={5} title={isYear ? 'Income and expenses' : 'Spending by day'}>
        <FlowChart points={r.series} series={isYear ? undefined : ['expenses']} label={isYear ? 'Income and expenses by month' : 'Spending by day'} height={250} />
        {isYear && <div className="mt-3 pl-[52px]"><FlowLegend /></div>}
      </Card>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-2">
        {r.expenses.length > 0 && (
          <>
            <Card order={6} title="Where it went">
              <CategoryBreakdown items={r.expenses} total={r.totals.expenses} range={`&from=${r.start}&to=${r.end}`} />
            </Card>
            <Card order={7} title={compared ? 'Category trends' : 'By category'}><Changes items={r.expenses.slice(0, 7)} goodWhen="down" before={before} /></Card>
          </>
        )}
        {r.income.length > 0 && <Card order={8} title="Income sources"><Changes items={r.income} goodWhen="up" before={before} /></Card>}
        {r.insights.length > 0 && <Card order={9} title="Insights"><InsightList insights={r.insights} here="/reports" /></Card>}
        {r.largestExpenses.length > 0 && (
          <Card order={10} title="Largest expenses" className="lg:col-span-2">
            <ul className="-my-2">{r.largestExpenses.map((t) => <TransactionRow key={t.id} transaction={t} showDate />)}</ul>
          </Card>
        )}
      </div>
    </div>
  );
};

const PlanView: React.FC = () => {
  const money = useMoney();
  const [months, setMonths] = useState('6');
  const { data, error, isError, refetch, isPlaceholderData } = useSpendingPlan(Number(months));
  if (!data) return isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ReportSkeleton />;
  if (data.limit === null) {
    return (
      <Card>
        <EmptyState icon={ChartNoAxesColumn} title="Record your income first" action={<Button variant="primary" onClick={() => openForm({ kind: 'transaction' })}>Add income</Button>}>
          The plan works out a monthly limit from what you earn and your essential costs.
        </EmptyState>
      </Card>
    );
  }
  const over = data.status === 'over';
  const facts = [
    { label: 'Average income', value: data.averageIncome },
    { label: 'Average expenses', value: data.averageExpenses },
    { label: 'Essential costs', value: data.essentials },
    { label: 'Savings target, 20%', value: data.savingsTarget }
  ];
  return (
    <div className={`space-y-4 md:space-y-5 ${isPlaceholderData ? 'app-stale' : 'app-fresh'}`}>
      <Card order={1} className="app-card-hero">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-[13.5px] text-mid">{over ? 'Over your plan this month' : 'Safe to spend this month'}</h2>
            <AnimatedMoney value={Math.abs(data.remaining || 0)} format={money.whole} className={`vq-display app-num mt-1.5 block text-[36px] leading-none md:text-[44px] ${over ? 'text-coral' : ''}`} />
            <p className="mt-3 text-[13px] text-low">
              {over ? 'Holding back for the rest of the month keeps your savings on course.' : `About ${money.full(Math.floor(data.dailyAllowance || 0))} a day for the next ${data.daysLeft} ${data.daysLeft === 1 ? 'day' : 'days'}.`}
            </p>
          </div>
          <Segmented size="sm" label="Based on" value={months} onChange={setMonths} options={[{ value: '3', label: '3 months' }, { value: '6', label: '6 months' }, { value: '12', label: '1 year' }]} />
        </div>
        <ProgressBar percent={data.percentUsed || 0} color={data.status === 'unknown' ? undefined : HEALTH_COLOR[data.status]} label="Monthly plan used" className="mt-7 !h-2" />
        <p className="app-num mt-2.5 text-[13px] text-mid"><span className="text-hi">{money.full(data.spentThisMonth)}</span> spent of a {money.whole(data.limit)} limit</p>
      </Card>
      <div className="grid gap-4 md:gap-5 lg:grid-cols-12">
        <Card order={2} className="lg:col-span-7" title="Income and expenses"><FlowChart points={data.series} label="Income and expenses by month" /><div className="mt-3 pl-[52px]"><FlowLegend /></div></Card>
        <Card order={3} className="lg:col-span-5" title="How the limit is set">
          <dl>
            {facts.map((f) => (
              <div key={f.label} className="flex h-11 items-center justify-between border-b border-line text-[13.5px] last:border-0"><dt className="text-mid">{f.label}</dt><dd className="app-num font-medium">{money.whole(f.value)}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-[12.5px] leading-relaxed text-low">
            Your limit is average income minus the savings target, and never less than your essential costs.{' '}
            {data.basisMonths ? `Based on ${data.basisMonths} finished ${data.basisMonths === 1 ? 'month' : 'months'} with activity.` : 'Based on this month, because no earlier month has activity yet.'}
            {data.budgeted > 0 && ` Your monthly budgets add up to ${money.full(data.budgeted)}.`}
          </p>
        </Card>
      </div>
    </div>
  );
};

const ReportSkeleton: React.FC = () => (
  <div className="app-fade space-y-5" role="status" aria-label="Loading the report">
    <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <Card key={i} className="h-[116px]"><Skeleton className="h-3.5 w-20" /><Skeleton className="mt-3 h-6 w-28" /></Card>)}</div>
    <Card><Skeleton className="h-[290px] w-full !rounded-xl" /></Card>
  </div>
);

const PeriodPanel: React.FC<{ period: 'month' | 'year'; value: string; current: string; onChange: (value: string) => void }> = ({ period, value, current, onChange }) => {
  const { data, error, isError, refetch, isPlaceholderData } = usePeriodReport(period, value);
  const [exporting, setExporting] = useState(false);
  const label = period === 'year' ? value : formatMonth(value, 'long');
  const exportCsv = async () => {
    if (!data) return;
    setExporting(true);
    try {
      await api.download(`/transactions/export?from=${data.start}&to=${data.end}`);
      toast.success('Export downloaded');
    } catch (err) {
      toast.error(err);
    } finally {
      setExporting(false);
    }
  };
  // Going back stops at the first transaction, but never hides the period on screen.
  const first = data?.firstTransaction?.slice(0, period === 'year' ? 4 : 7);
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <IconButton label={`Previous ${period}`} disabled={Boolean(data && (!first || value <= first))} onClick={() => onChange(shift(period, value, -1))} className="app-no-print -ml-2.5 disabled:opacity-30"><ChevronLeft className="h-5 w-5" /></IconButton>
          <h2 className="vq-display min-w-[148px] text-center text-[17px]">{label}</h2>
          <IconButton label={`Next ${period}`} disabled={value >= current} onClick={() => onChange(shift(period, value, 1))} className="app-no-print disabled:opacity-30"><ChevronRight className="h-5 w-5" /></IconButton>
        </div>
        <div className="app-no-print flex gap-2">
          <Button size="sm" onClick={exportCsv} busy={exporting} disabled={!data?.count} aria-label="Export as CSV"><Download className="h-4 w-4" /><span className="max-sm:hidden">Export</span></Button>
          <Button size="sm" onClick={() => window.print()} disabled={!data?.count} className="max-sm:!hidden"><Printer className="h-4 w-4" /> Print</Button>
        </div>
      </div>
      {data?.period === period ? (
        <div className={isPlaceholderData ? 'app-stale' : 'app-fresh'}><PeriodView report={data} /></div>
      ) : isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : <ReportSkeleton />}
    </>
  );
};

const ReportsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const view = (['month', 'year', 'plan'].includes(params.get('view') || '') ? params.get('view') : 'month') as View;
  const today = localToday();
  const current = { month: today.slice(0, 7), year: today.slice(0, 4) };
  const pattern = view === 'year' ? /^\d{4}$/ : /^\d{4}-(0[1-9]|1[0-2])$/;
  const wanted = params.get('value') || '';
  const open = (next: View, value = '') => setParams({ view: next, ...(value && { value }) }, { replace: true });

  return (
    <>
      <PageHeader title="Reports" subtitle="How your money moves over time.">
        <Segmented label="Report" value={view} onChange={(v) => open(v)} options={[{ value: 'month', label: 'Monthly' }, { value: 'year', label: 'Yearly' }, { value: 'plan', label: 'Spending plan' }]} />
      </PageHeader>
      {view === 'plan' ? <PlanView /> : (
        <PeriodPanel key={view} period={view} value={pattern.test(wanted) && wanted <= current[view] ? wanted : current[view]} current={current[view]} onChange={(value) => open(view, value)} />
      )}
    </>
  );
};
export default ReportsPage;

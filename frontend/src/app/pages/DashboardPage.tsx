import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, ChartPie, Plus, Target } from 'lucide-react';
import { BalanceChart } from '../charts/BalanceChart';
import { CategoryBreakdown } from '../charts/CategoryBreakdown';
import { FlowChart, FlowLegend } from '../charts/FlowChart';
import { addDays, formatDay, formatMonth, formatPercent, localToday } from '../lib/format';
import { useMoney } from '../lib/money';
import { openForm, type Form } from '../lib/overlays';
import { useDashboard, useUser } from '../lib/queries';
import type { Dashboard } from '../lib/types';
import { InsightList } from '../parts/InsightList';
import { TransactionRow } from '../parts/TransactionRow';
import {
  AnimatedMoney, Button, Card, CardLink, Delta, EmptyState, ErrorState, HEALTH_COLOR, PageHeader, ProgressBar, Segmented, Skeleton, SkeletonRows
} from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 5 || hour >= 18 ? 'Good evening' : hour < 12 ? 'Good morning' : 'Good afternoon';
};

const RANGES = [{ value: '30', label: '1M' }, { value: '90', label: '3M' }, { value: '180', label: '6M' }, { value: '365', label: '1Y' }];

/** Walks back from today's balance, undoing one day of activity at a time. */
const balanceHistory = (total: number, today: string, dailyNet: Dashboard['dailyNet'], days: number) => {
  const net = new Map(dailyNet.map((d) => [d.date, d.net]));
  const points = [];
  let value = total;
  let date = today;
  for (let i = 0; i < days; i++) {
    points.push({ date, value: Math.round(value * 100) / 100 });
    value -= net.get(date) || 0;
    date = addDays(date, -1);
  }
  return points.reverse();
};

const BalanceCard: React.FC<{ data: Dashboard }> = ({ data }) => {
  const money = useMoney();
  const [range, setRange] = useState('90');
  const points = useMemo(
    () => balanceHistory(data.balance.total, data.today, data.dailyNet, Number(range)),
    [data.balance.total, data.today, data.dailyNet, range]
  );
  const moved = data.balance.total - points[0].value;
  return (
    <Card order={1} className="app-card-hero lg:col-span-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-[13.5px] text-mid">Total balance</h2>
          <AnimatedMoney value={data.balance.total} format={money.full} className="vq-display app-num mt-1.5 block text-[36px] leading-none md:text-[44px]" />
          <p className="mt-3 text-[13px] text-low">
            <span className={moved > 0 ? 'text-mint' : moved < 0 ? 'text-coral' : ''}>{money.signed(Math.round(moved * 100) / 100)}</span> since {formatDay(points[0].date)}
            {data.balance.owed > 0 && <span className="ml-3">{money.full(data.balance.owed)} owed</span>}
          </p>
        </div>
        <Segmented size="sm" label="Period" value={range} onChange={setRange} options={RANGES} />
      </div>
      <div className="mt-6"><BalanceChart points={points} /></div>
    </Card>
  );
};

const MonthCard: React.FC<{ data: Dashboard }> = ({ data }) => {
  const money = useMoney();
  const { totals, change, key } = data.month;
  const compared = data.month.previousTotals.income + data.month.previousTotals.expenses > 0;
  const keep = totals.income > 0 ? Math.max(0, Math.min(100, (totals.expenses / totals.income) * 100)) : 0;
  return (
    <Card order={2} className="flex flex-col lg:col-span-4" title={formatMonth(key, 'long')} action={<CardLink to="/reports">Report</CardLink>}>
      <dl className="flex-1 space-y-5">
        <div>
          <dt className="text-[13px] text-mid">Income</dt>
          <dd>
            <AnimatedMoney value={totals.income} format={money.full} className="app-num mt-1 block text-[24px] font-semibold text-mint" />
            {compared && <Delta value={change.income} goodWhen="up" note="on last month" />}
          </dd>
        </div>
        <div>
          <dt className="text-[13px] text-mid">Expenses</dt>
          <dd>
            <AnimatedMoney value={totals.expenses} format={money.full} className="app-num mt-1 block text-[24px] font-semibold" />
            {compared && <Delta value={change.expenses} goodWhen="down" note="on last month" />}
          </dd>
        </div>
      </dl>
      <div className="mt-6 border-t border-line pt-5">
        <div className="mb-2.5 flex items-baseline justify-between text-[13px]">
          <span className="text-mid">{totals.net < 0 ? 'Overspent' : 'Left over'}</span>
          <span className={`app-num font-medium ${totals.net < 0 ? 'text-coral' : ''}`}>{money.full(Math.abs(totals.net))}</span>
        </div>
        <ProgressBar percent={keep} color={totals.net < 0 ? '#F87171' : undefined} label="Share of income spent" />
        <p className="mt-2.5 text-[12.5px] text-low">
          {totals.income > 0 ? `${formatPercent(Math.round((totals.expenses / totals.income) * 100))} of income spent` : 'No income recorded this month'}
        </p>
      </div>
    </Card>
  );
};

/** Shown until the person has the basics in place, with real progress. */
const GettingStarted: React.FC<{ data: Dashboard }> = ({ data }) => {
  const steps: { done: boolean; title: string; text: string; form: Form }[] = [
    { done: data.accounts.length > 0, title: 'Add an account', text: 'A bank account, a card or cash, with its current balance.', form: { kind: 'account' } },
    { done: data.recent.length > 0, title: 'Record a transaction', text: 'Your charts and reports fill in from here.', form: { kind: 'transaction' } },
    { done: data.budgets.length > 0, title: 'Set a budget', text: 'Get an alert before a category runs over.', form: { kind: 'budget' } },
    { done: data.goals.length > 0, title: 'Start a savings goal', text: 'See what to put aside each month.', form: { kind: 'goal' } }
  ];
  const next = steps.findIndex((s) => !s.done);
  return (
    <Card order={0} className="app-card-hero lg:col-span-12" title="Set up your finances" action={<span className="text-[13px] text-low">{steps.filter((s) => s.done).length} of 4 done</span>}>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              disabled={s.done}
              onClick={() => openForm(s.form)}
              className={`app-press flex h-full w-full flex-col items-start rounded-2xl border p-4 text-left ${
                i === next ? 'border-iris/40 bg-iris/[0.09] hover:bg-iris/[0.13]' : 'border-line bg-white/[0.02] enabled:hover:bg-white/[0.045]'
              }`}
            >
              <span className={`mb-4 grid h-7 w-7 place-items-center rounded-full text-[12.5px] font-semibold ${s.done ? 'bg-mint/15 text-mint' : 'bg-white/[0.07] text-mid'}`}>
                {s.done ? <Check className="h-4 w-4" aria-label="Done" /> : i + 1}
              </span>
              <span className={`text-[14px] font-medium ${s.done ? 'text-low' : ''}`}>{s.title}</span>
              <span className="mt-1 text-[12.5px] leading-relaxed text-low">{s.text}</span>
            </button>
          </li>
        ))}
      </ol>
    </Card>
  );
};

const CashFlowCard: React.FC<{ data: Dashboard }> = ({ data }) => {
  const [months, setMonths] = useState('6');
  const points = useMemo(() => data.cashFlow.slice(-Number(months)), [data.cashFlow, months]);
  return (
    <Card
      order={3}
      className="lg:col-span-7"
      title="Cash flow"
      action={<Segmented size="sm" label="Period" value={months} onChange={setMonths} options={[{ value: '6', label: '6M' }, { value: '12', label: '1Y' }]} />}
    >
      <FlowChart points={points} label="Income and expenses by month" height={236} />
      <div className="mt-3 pl-[52px]"><FlowLegend /></div>
    </Card>
  );
};

const DashboardView: React.FC<{ data: Dashboard }> = ({ data }) => {
  const money = useMoney();
  const isNew = !data.accounts.length || !data.recent.length || (!data.budgets.length && !data.goals.length);
  const hasActivity = data.recent.length > 0;
  // The budgets closest to their limit come first.
  const budgets = [...data.budgets].sort((a, b) => b.percentUsed - a.percentUsed).slice(0, 4);
  const goals = data.goals.filter((g) => !g.isComplete).concat(data.goals.filter((g) => g.isComplete)).slice(0, 3);

  return (
    <div className="grid gap-4 md:gap-5 lg:grid-cols-12">
      {isNew && <GettingStarted data={data} />}
      {data.accounts.length > 0 && (
        <>
          <BalanceCard data={data} />
          <MonthCard data={data} />
        </>
      )}
      {hasActivity && (
        <>
          <CashFlowCard data={data} />
          <Card order={4} className="lg:col-span-5" title="Spending" action={<span className="text-[13px] text-low">{formatMonth(data.month.key, 'long')}</span>}>
            {data.month.expenses.length ? (
              <CategoryBreakdown items={data.month.expenses} total={data.month.totals.expenses} range={`&from=${data.month.key}-01`} />
            ) : (
              <EmptyState compact icon={ChartPie} title="No spending yet this month">New expenses show up here by category.</EmptyState>
            )}
          </Card>
          <Card order={5} className="lg:col-span-7" title="Recent transactions" action={<CardLink to="/transactions">View all</CardLink>}>
            <ul className="-my-2">{data.recent.map((t) => <TransactionRow key={t.id} transaction={t} showDate />)}</ul>
          </Card>
          <Card order={6} className="lg:col-span-5" title="Budgets" action={budgets.length > 0 && <CardLink to="/budgets">View all</CardLink>}>
            {budgets.length ? (
              <ul className="space-y-5">
                {budgets.map((b) => (
                  <li key={b.id}>
                    <div className="mb-2.5 flex items-center gap-3">
                      <CategoryIcon icon={b.category.icon} color={b.category.color} size="sm" />
                      <span className="min-w-0 flex-1 truncate text-[14px] font-medium">{b.category.name}</span>
                      <span className={`app-num text-[13px] ${b.status === 'over' ? 'text-coral' : 'text-mid'}`}>
                        {b.remaining < 0 ? `${money.full(-b.remaining)} over` : `${money.full(b.remaining)} left`}
                      </span>
                    </div>
                    <ProgressBar percent={b.percentUsed} color={HEALTH_COLOR[b.status]} label={`${b.category.name} budget used`} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact icon={ChartPie} title="No budgets yet" action={<Button size="sm" onClick={() => openForm({ kind: 'budget' })}>Create a budget</Button>}>
                Set a limit and see what is left at a glance.
              </EmptyState>
            )}
          </Card>
          <Card order={7} className="lg:col-span-7" title="Savings goals" action={goals.length > 0 && <CardLink to="/goals">View all</CardLink>}>
            {goals.length ? (
              <ul className="space-y-5">
                {goals.map((g) => (
                  <li key={g.id} className="flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2.5 flex items-baseline justify-between gap-3">
                        <span className="truncate text-[14px] font-medium">{g.name}</span>
                        <span className="app-num text-[13px] text-mid">
                          <span className="text-hi">{money.full(g.saved)}</span><span className="max-sm:hidden"> of {money.full(g.target)}</span>
                        </span>
                      </div>
                      <ProgressBar percent={g.percent} color={g.isComplete ? '#34D399' : undefined} label={`${g.name} saved`} />
                    </div>
                    {g.isComplete ? (
                      <span className="w-[76px] text-center text-[13px] font-medium text-mint">Complete</span>
                    ) : (
                      <Button size="sm" className="w-[76px]" aria-label={`Add to ${g.name}`} onClick={() => openForm({ kind: 'contribution', item: g })}>Add</Button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState compact icon={Target} title="No goals yet" action={<Button size="sm" onClick={() => openForm({ kind: 'goal' })}>Start a goal</Button>}>
                Name what you are saving for and track it here.
              </EmptyState>
            )}
          </Card>
          {data.insights.length > 0 && (
            <Card order={8} className="lg:col-span-5" title="Insights"><InsightList insights={data.insights} here="/dashboard" /></Card>
          )}
        </>
      )}
      {data.accounts.length > 0 && !hasActivity && (
        <Card order={3} className="lg:col-span-12">
          <EmptyState icon={ArrowLeftRight} title="Your activity starts here" action={<Button variant="primary" onClick={() => openForm({ kind: 'transaction' })}><Plus className="h-4 w-4" /> Add a transaction</Button>}>
            Cash flow, spending and insights appear with your first transaction.
          </EmptyState>
        </Card>
      )}
    </div>
  );
};

const DashboardSkeleton: React.FC = () => (
  <div className="app-fade grid gap-4 md:gap-5 lg:grid-cols-12" role="status" aria-label="Loading your dashboard">
    <Card className="h-[405px] lg:col-span-8"><Skeleton className="h-4 w-24" /><Skeleton className="mt-3 h-10 w-52" /><Skeleton className="mt-12 h-[230px] w-full !rounded-xl" /></Card>
    <Card className="h-[405px] lg:col-span-4"><Skeleton className="h-4 w-32" /><Skeleton className="mt-10 h-7 w-36" /><Skeleton className="mt-10 h-7 w-36" /></Card>
    <Card className="lg:col-span-7"><Skeleton className="mb-6 h-4 w-24" /><Skeleton className="h-[240px] w-full !rounded-xl" /></Card>
    <Card className="lg:col-span-5"><Skeleton className="mb-4 h-4 w-24" /><SkeletonRows rows={4} /></Card>
  </div>
);

const DashboardPage: React.FC = () => {
  const user = useUser();
  const { data, error, isError, refetch } = useDashboard();
  const today = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${localToday()}T12:00:00`));
  return (
    <>
      <PageHeader title={`${greeting()}, ${user.name.split(' ')[0]}`} subtitle={today} />
      {data ? <DashboardView data={data} /> : isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : <DashboardSkeleton />}
    </>
  );
};
export default DashboardPage;


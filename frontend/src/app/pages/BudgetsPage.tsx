import React from 'react';
import { Link } from 'react-router-dom';
import { ChartPie, Plus, TriangleAlert } from 'lucide-react';
import { formatDay, formatPercent, localToday, toDate } from '../lib/format';
import { useMoney } from '../lib/money';
import { confirm, openForm } from '../lib/overlays';
import { useBudgets, useDeleteBudget } from '../lib/queries';
import type { Budget } from '../lib/types';
import { CardMenu } from '../parts/CardMenu';
import { AnimatedMoney, Button, Card, EmptyState, ErrorState, HEALTH_COLOR, PageHeader, ProgressBar, Skeleton, toast } from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';

const daysLeft = (end: string) => Math.max(1, Math.round((toDate(end).getTime() - toDate(localToday()).getTime()) / 86400000) + 1);

const BudgetCard: React.FC<{ budget: Budget; order: number; onDelete: () => void }> = ({ budget: b, order, onDelete }) => {
  const money = useMoney();
  const left = daysLeft(b.periodEnd);
  return (
    <li className="app-card app-rise p-5" style={{ '--i': order } as React.CSSProperties}>
      <div className="flex items-start gap-3">
        <CategoryIcon icon={b.category.icon} color={b.category.color} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14.5px] font-medium">{b.category.name}</h3>
          <Link to={`/transactions?categoryId=${b.category.id}&from=${b.periodStart}`} className="mt-0.5 inline-block rounded text-[12.5px] text-low transition-colors hover:text-hi">
            View spending
          </Link>
        </div>
        <CardMenu name={b.category.name} onEdit={() => openForm({ kind: 'budget', item: b })} onDelete={onDelete} />
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-3">
        <span className={`app-num text-[22px] font-semibold ${b.status === 'over' ? 'text-coral' : ''}`}>
          {money.full(Math.abs(b.remaining))}
          <span className="ml-1.5 text-[13px] font-normal text-low">{b.remaining < 0 ? 'over' : 'left'}</span>
        </span>
        <span className="app-num text-[13px] text-mid">{formatPercent(b.percentUsed)}</span>
      </div>
      <ProgressBar percent={b.percentUsed} color={HEALTH_COLOR[b.status]} label={`${b.category.name} budget used`} className="my-3" />
      <p className="app-num text-[12.5px] text-low">{money.full(b.spent)} of {money.full(b.limit)} spent</p>
      <p className={`mt-4 flex min-h-[36px] items-start gap-2 border-t border-line pt-3.5 text-[12.5px] leading-snug ${b.status === 'ok' ? 'text-low' : b.status === 'warning' ? 'text-gold' : 'text-[#FCA5A5]'}`}>
        {b.status !== 'ok' && <TriangleAlert className="mt-px h-3.5 w-3.5 flex-shrink-0" />}
        {b.status === 'over'
          ? `Over the limit with ${left} ${left === 1 ? 'day' : 'days'} to go`
          : `${money.full(Math.floor(b.remaining / left))} a day until ${formatDay(b.periodEnd)}`}
      </p>
    </li>
  );
};

const BudgetsPage: React.FC = () => {
  const money = useMoney();
  const { data, error, isError, refetch } = useBudgets();
  const remove = useDeleteBudget();
  const askDelete = (b: Budget) =>
    confirm({
      title: `Delete the ${b.category.name} budget?`,
      description: 'Your transactions stay as they are. You will no longer get alerts for this category.',
      confirmLabel: 'Delete budget',
      run: async () => {
        await remove.mutateAsync(b.id);
        toast.success('Budget deleted');
      }
    });

  const groups = (['monthly', 'yearly'] as const)
    .map((period) => ({ period, items: (data || []).filter((b) => b.period === period).sort((a, b) => b.percentUsed - a.percentUsed) }))
    .filter((g) => g.items.length);

  return (
    <>
      <PageHeader title="Budgets" subtitle="Limits by category, and what is left of them.">
        <Button variant="primary" onClick={() => openForm({ kind: 'budget' })}><Plus className="h-4 w-4" /> Create budget</Button>
      </PageHeader>
      {!data && isError && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!data && !isError && (
        <div className="space-y-5" role="status" aria-label="Loading budgets">
          <Card className="h-[136px]"><Skeleton className="h-4 w-24" /><Skeleton className="mt-4 h-8 w-44" /></Card>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Card key={i} className="h-[232px]"><Skeleton className="h-10 w-10 !rounded-xl" /></Card>)}</div>
        </div>
      )}
      {data?.length === 0 && (
        <Card order={1}>
          <EmptyState icon={ChartPie} title="Create your first budget" action={<Button variant="primary" onClick={() => openForm({ kind: 'budget' })}>Create a budget</Button>}>
            Choose a category such as food or shopping and a limit. VYNQRO warns you before you reach it.
          </EmptyState>
        </Card>
      )}
      {groups.map(({ period, items }, g) => {
        const limit = items.reduce((s, b) => s + b.limit, 0);
        const spent = items.reduce((s, b) => s + b.spent, 0);
        const used = (spent / limit) * 100;
        return (
          <section key={period} className={g ? 'mt-10' : ''}>
            <Card order={1} className="app-card-hero mb-4">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-[13.5px] text-mid">{spent > limit ? 'Over' : 'Left'} this {period === 'yearly' ? 'year' : 'month'}</h2>
                  <AnimatedMoney value={Math.abs(limit - spent)} format={money.full} className={`vq-display app-num mt-1.5 block text-[34px] leading-none md:text-[38px] ${spent > limit ? 'text-coral' : ''}`} />
                </div>
                <p className="app-num text-[13.5px] text-mid"><span className="text-hi">{money.full(spent)}</span> of {money.full(limit)} spent</p>
              </div>
              <ProgressBar percent={used} color={spent > limit ? HEALTH_COLOR.over : undefined} label="Total budget used" />
            </Card>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((b, i) => <BudgetCard key={b.id} budget={b} order={i + 2} onDelete={() => askDelete(b)} />)}
            </ul>
          </section>
        );
      })}
    </>
  );
};
export default BudgetsPage;

import React, { useState } from 'react';
import { CalendarDays, Check, ChevronDown, Plus, Target, X } from 'lucide-react';
import { formatDate, formatDay, formatPercent } from '../lib/format';
import { useMoney } from '../lib/money';
import { confirm, openForm } from '../lib/overlays';
import { useDeleteGoal, useGoals, useRemoveContribution, useUser } from '../lib/queries';
import type { Goal } from '../lib/types';
import { CardMenu } from '../parts/CardMenu';
import { AnimatedMoney, Button, Card, EmptyState, ErrorState, IconButton, PageHeader, ProgressBar, Skeleton, toast } from '../ui';

const deadlineText = (g: Goal) => {
  if (g.isComplete) return 'Target reached';
  if (g.daysLeft < 0) return 'Target date has passed';
  if (g.daysLeft === 0) return 'Due today';
  return `${g.daysLeft} ${g.daysLeft === 1 ? 'day' : 'days'} left`;
};

const GoalCard: React.FC<{ goal: Goal; order: number; onDelete: () => void }> = ({ goal: g, order, onDelete }) => {
  const money = useMoney();
  const user = useUser();
  const undo = useRemoveContribution();
  const [history, setHistory] = useState(false);
  const accent = g.isComplete ? '#34D399' : '#8B7FF0';

  const askUndo = (id: string, amount: number) =>
    confirm({
      title: 'Remove this contribution?',
      description: `${money.full(amount)} will be taken off ${g.name}.`,
      confirmLabel: 'Remove',
      run: async () => {
        await undo.mutateAsync({ goalId: g.id, id });
        toast.success('Contribution removed');
      }
    });

  return (
    <li className="app-card app-rise flex flex-col p-5 md:p-6" style={{ '--i': order } as React.CSSProperties}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl" style={{ background: `${accent}1f`, color: accent }}>
          {g.isComplete ? <Check className="h-[18px] w-[18px]" strokeWidth={2.4} /> : <Target className="h-[18px] w-[18px]" strokeWidth={1.8} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] font-medium">{g.name}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-low">
            <CalendarDays className="h-3.5 w-3.5" /> {formatDate(g.deadline, user.dateFormat)} · {deadlineText(g)}
          </p>
        </div>
        <CardMenu name={g.name} onEdit={() => openForm({ kind: 'goal', item: g })} onDelete={onDelete} />
      </div>
      <div className="mt-6 flex items-baseline justify-between gap-3">
        <span className="app-num text-[24px] font-semibold">
          <AnimatedMoney value={g.saved} format={money.full} />
          <span className="ml-1.5 text-[13px] font-normal text-low">of {money.full(g.target)}</span>
        </span>
        <span className={`app-num text-[14px] font-medium ${g.isComplete ? 'text-mint' : 'text-mid'}`}>{formatPercent(g.percent)}</span>
      </div>
      <ProgressBar percent={g.percent} color={accent} label={`${g.name} saved`} className="mt-3.5 !h-2" />
      <p className="mt-3.5 min-h-[20px] text-[13px] leading-snug text-mid">
        {g.isComplete
          ? 'You did it. This goal is fully funded.'
          : g.daysLeft > 0
            ? <>Save <span className="app-num font-medium text-hi">{money.whole(Math.ceil(g.monthlyNeeded))}</span> a month to get there in time.</>
            : <><span className="app-num font-medium text-hi">{money.full(g.remaining)}</span> still to go. Edit the goal to choose a new date.</>}
      </p>
      {g.description && <p className="mt-2 text-[13px] leading-relaxed text-low">{g.description}</p>}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <Button size="sm" variant={g.isComplete ? 'secondary' : 'primary'} onClick={() => openForm({ kind: 'contribution', item: g })}>
          <Plus className="h-4 w-4" /> Contribute
        </Button>
        {g.contributions.length > 0 && (
          <Button size="sm" variant="ghost" aria-expanded={history} onClick={() => setHistory((v) => !v)}>
            History <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${history ? 'rotate-180' : ''}`} />
          </Button>
        )}
      </div>
      {history && g.contributions.length > 0 && (
        <ul className="app-fade mt-4 max-h-[232px] overflow-y-auto overscroll-contain border-t border-line pt-2">
          {g.contributions.map((c) => (
            <li key={c.id} className="flex h-11 items-center gap-3 text-[13px]">
              <span className="min-w-0 flex-1 truncate text-mid">{c.note || 'Contribution'}</span>
              <span className="text-low">{formatDay(c.date)}</span>
              <span className="app-num font-medium text-mint">{money.signed(c.amount)}</span>
              <IconButton label={`Remove the contribution of ${money.full(c.amount)}`} onClick={() => askUndo(c.id, c.amount)} className="!h-8 !w-8"><X className="h-3.5 w-3.5" /></IconButton>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};

const GoalsPage: React.FC = () => {
  const money = useMoney();
  const { data, error, isError, refetch } = useGoals();
  const remove = useDeleteGoal();
  const askDelete = (g: Goal) =>
    confirm({
      title: `Delete ${g.name}?`,
      description: 'Its progress and contribution history will be removed. This cannot be undone.',
      confirmLabel: 'Delete goal',
      run: async () => {
        await remove.mutateAsync(g.id);
        toast.success('Goal deleted');
      }
    });

  const active = data?.filter((g) => !g.isComplete) || [];
  const saved = data?.reduce((s, g) => s + g.saved, 0) || 0;
  const needed = active.reduce((s, g) => s + (g.daysLeft > 0 ? g.monthlyNeeded : 0), 0);
  const ordered = [...active, ...(data?.filter((g) => g.isComplete) || [])];

  return (
    <>
      <PageHeader title="Goals" subtitle="What you are saving for, and how close you are.">
        <Button variant="primary" onClick={() => openForm({ kind: 'goal' })}><Plus className="h-4 w-4" /> Create goal</Button>
      </PageHeader>
      {!data && isError && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!data && !isError && (
        <div className="space-y-5" role="status" aria-label="Loading goals">
          <Card className="h-[110px]"><Skeleton className="h-4 w-24" /><Skeleton className="mt-4 h-8 w-44" /></Card>
          <div className="grid gap-4 md:grid-cols-2">{[0, 1].map((i) => <Card key={i} className="h-[262px]"><Skeleton className="h-10 w-10 !rounded-xl" /></Card>)}</div>
        </div>
      )}
      {data?.length === 0 && (
        <Card order={1}>
          <EmptyState icon={Target} title="Start your first goal" action={<Button variant="primary" onClick={() => openForm({ kind: 'goal' })}>Create a goal</Button>}>
            An emergency fund, a trip or a new laptop. Set the amount and date, and VYNQRO works out the monthly step.
          </EmptyState>
        </Card>
      )}
      {data && data.length > 0 && (
        <div className="space-y-5">
          <Card order={1} className="app-card-hero">
            <dl className="flex flex-wrap items-end gap-x-12 gap-y-5">
              <div className="max-sm:basis-full">
                <dt className="text-[13.5px] text-mid">Saved towards goals</dt>
                <dd><AnimatedMoney value={saved} format={money.full} className="vq-display app-num mt-1.5 block text-[34px] leading-none md:text-[38px]" /></dd>
              </div>
              <div>
                <dt className="text-[13px] text-low">Needed each month</dt>
                <dd className="app-num mt-1 text-[17px] font-medium">{money.whole(needed)}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-low">Completed</dt>
                <dd className="app-num mt-1 text-[17px] font-medium">{data.length - active.length} of {data.length}</dd>
              </div>
            </dl>
          </Card>
          <ul className="grid items-start gap-4 md:grid-cols-2">
            {ordered.map((g, i) => <GoalCard key={g.id} goal={g} order={i + 2} onDelete={() => askDelete(g)} />)}
          </ul>
        </div>
      )}
    </>
  );
};
export default GoalsPage;

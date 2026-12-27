import React, { useState } from 'react';
import { newSubmission } from '../lib/api';
import { addDays, currencySymbol, localToday, parseAmount } from '../lib/format';
import { useMoney } from '../lib/money';
import { useContribute, useSaveGoal, useUser } from '../lib/queries';
import type { Goal } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, FormError, TextField, toast } from '../ui';

export const GoalForm: React.FC<{ goal?: Goal; onDone: () => void }> = ({ goal, onDone }) => {
  const user = useUser();
  const save = useSaveGoal();
  const symbol = currencySymbol(user.currency);
  const form = useForm({
    name: goal?.name || '',
    target: goal ? String(goal.target) : '',
    saved: '',
    deadline: goal?.deadline || '',
    description: goal?.description || ''
  });
  const { values, set, errors } = form;

  const submit = form.submit(
    (v) => ({
      name: !v.name.trim() && 'Give the goal a name.',
      target: (parseAmount(v.target) || 0) < 1 && 'Enter a target of at least 1.',
      saved: v.saved.trim() !== '' && parseAmount(v.saved) === null && 'Enter a number with at most two decimals.',
      deadline: !v.deadline ? 'Choose a target date.' : !goal && v.deadline <= localToday() && 'Choose a date in the future.'
    }),
    async ({ saved, ...v }) => {
      await save.mutateAsync({
        ...v, id: goal?.id, name: v.name.trim(), target: parseAmount(v.target), ...(!goal && { saved: parseAmount(saved) || 0 })
      });
      toast.success(goal ? 'Goal updated' : 'Goal created');
      onDone();
    }
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField label="Goal name" placeholder="Emergency fund" maxLength={60} value={values.name} onChange={set('name')} error={errors.name} data-autofocus />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Target amount" prefix={symbol} inputMode="decimal" autoComplete="off" placeholder="0" value={values.target} onChange={set('target')} error={errors.target} className="app-num" />
        <TextField label="Target date" type="date" min={goal ? undefined : addDays(localToday(), 1)} value={values.deadline} onChange={set('deadline')} error={errors.deadline} />
      </div>
      {!goal && (
        <TextField label="Already saved" optional prefix={symbol} inputMode="decimal" autoComplete="off" placeholder="0" value={values.saved} onChange={set('saved')} error={errors.saved} className="app-num" />
      )}
      <TextField label="Note" optional maxLength={200} value={values.description} onChange={set('description')} error={errors.description} />
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">{goal ? 'Save changes' : 'Create goal'}</Button>
    </form>
  );
};

export const ContributionForm: React.FC<{ goal: Pick<Goal, 'id' | 'name' | 'remaining' | 'monthlyNeeded'>; onDone: () => void }> = ({ goal, onDone }) => {
  const user = useUser();
  const money = useMoney();
  const contribute = useContribute();
  const [submission] = useState(newSubmission);
  const form = useForm({ amount: '', date: localToday(), note: '' });
  const { values, set, errors } = form;

  const submit = form.submit(
    (v) => ({
      amount: !parseAmount(v.amount) && 'Enter an amount greater than zero, with at most two decimals.',
      date: (!v.date || v.date > localToday()) && 'Choose today or an earlier date.'
    }),
    async (v) => {
      const { goal: updated } = await contribute.mutateAsync({ ...v, id: goal.id, submission, amount: parseAmount(v.amount) as number });
      toast.success(updated.isComplete ? `${goal.name} is complete` : `${money.full(parseAmount(v.amount) as number)} added to ${goal.name}`);
      onDone();
    }
  );

  // Two useful amounts: this month's share, and everything that is missing.
  const suggestions = [...new Set([Math.min(goal.remaining, Math.ceil(goal.monthlyNeeded)), goal.remaining])].filter((n) => n > 0);

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField
        label="Amount" prefix={currencySymbol(user.currency)} inputMode="decimal" autoComplete="off" placeholder="0"
        value={values.amount} onChange={set('amount')} error={errors.amount} data-autofocus className="app-num !h-14 !text-[22px] font-semibold"
      />
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((n) => (
            <Button key={n} size="sm" onClick={() => set('amount')(String(n))}>
              {money.full(n)}
              <span className="text-low">{n === goal.remaining ? 'to finish' : 'this month'}</span>
            </Button>
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Date" type="date" max={localToday()} value={values.date} onChange={set('date')} error={errors.date} />
        <TextField label="Note" optional maxLength={120} value={values.note} onChange={set('note')} error={errors.note} />
      </div>
      <p className="text-[12.5px] leading-relaxed text-low">This tracks your progress. It does not move money out of an account.</p>
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">Add contribution</Button>
    </form>
  );
};

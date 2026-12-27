import React from 'react';
import { currencySymbol, parseAmount } from '../lib/format';
import { useBudgets, useCategories, useSaveBudget, useUser } from '../lib/queries';
import type { Budget } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, Field, FormError, Segmented, Select, TextField, toast } from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';

export const BudgetForm: React.FC<{ budget?: Budget; onDone: () => void }> = ({ budget, onDone }) => {
  const user = useUser();
  const { data: categories = [] } = useCategories();
  const { data: budgets = [] } = useBudgets();
  const save = useSaveBudget();
  const form = useForm({
    categoryId: budget?.category.id || '',
    limit: budget ? String(budget.limit) : '',
    period: budget?.period || ('monthly' as Budget['period']),
    alertThreshold: budget?.alertThreshold || 80
  });
  const { values, set, errors } = form;

  const options = categories
    .filter((c) => c.type === 'expense' && !budgets.some((b) => b.category.id === c.id && b.period === values.period))
    .map((c) => ({ value: c.id, label: c.name, icon: <CategoryIcon icon={c.icon} color={c.color} size="sm" /> }));

  const submit = form.submit(
    (v) => ({
      categoryId: !v.categoryId && 'Choose a category.',
      limit: (parseAmount(v.limit) || 0) < 1 && 'Enter a limit of at least 1.'
    }),
    async (v) => {
      const limit = parseAmount(v.limit);
      await save.mutateAsync(budget ? { id: budget.id, limit, alertThreshold: v.alertThreshold } : { ...v, limit });
      toast.success(budget ? 'Budget updated' : 'Budget created');
      onDone();
    }
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {!budget && (
        <>
          <Segmented
            label="Period"
            value={values.period}
            onChange={(period) => form.setValues((v) => ({ ...v, period, categoryId: '' }))}
            options={[{ value: 'monthly', label: 'Every month' }, { value: 'yearly', label: 'Every year' }]}
            className="w-full"
          />
          <Field label="Category" error={errors.categoryId}>
            {(ids) => <Select {...ids} value={values.categoryId} options={options} onChange={set('categoryId')} placeholder="Choose an expense category" />}
          </Field>
        </>
      )}
      <TextField
        label={`Limit per ${values.period === 'yearly' ? 'year' : 'month'}`}
        prefix={currencySymbol(user.currency)}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={values.limit}
        onChange={set('limit')}
        error={errors.limit}
        data-autofocus
        className="app-num"
      />
      <Field label={`Alert me at ${values.alertThreshold}% of the limit`}>
        {({ id }) => (
          <input
            id={id}
            type="range"
            min={50}
            max={100}
            step={5}
            value={values.alertThreshold}
            onChange={(e) => set('alertThreshold')(Number(e.target.value))}
            className="h-8 w-full cursor-pointer accent-[#7C6FF0]"
          />
        )}
      </Field>
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">{budget ? 'Save changes' : 'Create budget'}</Button>
    </form>
  );
};

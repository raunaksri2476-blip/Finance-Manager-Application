import React, { useMemo, useState } from 'react';
import { newSubmission } from '../lib/api';
import { currencySymbol, localToday, parseAmount } from '../lib/format';
import { useMoney } from '../lib/money';
import { useAccounts, useCategories, useSaveTransaction, useUser } from '../lib/queries';
import type { FlowType, Transaction } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, Field, FormError, Segmented, Select, TextField, toast } from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';

const LAST_ACCOUNT = 'vynqro_last_account';

export const TransactionForm: React.FC<{ transaction?: Transaction; onDone: () => void }> = ({ transaction, onDone }) => {
  const user = useUser();
  const money = useMoney();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const save = useSaveTransaction();
  const [submission] = useState(newSubmission);

  const form = useForm({
    type: (transaction?.type || 'expense') as FlowType,
    amount: transaction ? String(transaction.amount) : '',
    title: transaction?.title || '',
    categoryId: transaction?.category?.id || '',
    accountId: transaction?.account.id || localStorage.getItem(LAST_ACCOUNT) || '',
    date: transaction?.date || localToday(),
    notes: transaction?.notes || ''
  });
  const { values, set, errors } = form;

  const accountOptions = useMemo(
    () => accounts.map((a) => ({ value: a.id, label: a.name, hint: money.full(a.balance) })),
    [accounts, money]
  );
  const categoryOptions = useMemo(
    () =>
      categories
        .filter((c) => c.type === values.type)
        .map((c) => ({ value: c.id, label: c.name, icon: <CategoryIcon icon={c.icon} color={c.color} size="sm" /> })),
    [categories, values.type]
  );
  // A remembered account may be gone, or belong to another user of this browser.
  const accountId = accounts.some((a) => a.id === values.accountId) ? values.accountId : accounts[0]?.id || '';

  const submit = form.submit(
    (v) => ({
      amount: !parseAmount(v.amount) && 'Enter an amount greater than zero, with at most two decimals.',
      title: !v.title.trim() && 'Add a short description.',
      categoryId: !v.categoryId && 'Choose a category.',
      date: !v.date ? 'Choose a date.' : v.date > localToday() && 'The date cannot be in the future.'
    }),
    async (v) => {
      await save.mutateAsync({ ...v, id: transaction?.id, submission, amount: parseAmount(v.amount), title: v.title.trim(), accountId });
      localStorage.setItem(LAST_ACCOUNT, accountId);
      toast.success(transaction ? 'Transaction updated' : 'Transaction added');
      onDone();
    }
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Segmented
        label="Type"
        value={values.type}
        onChange={(type) => form.setValues((v) => ({ ...v, type, categoryId: '' }))}
        options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]}
        className="w-full"
      />
      <TextField
        label="Amount"
        prefix={currencySymbol(user.currency)}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={values.amount}
        onChange={set('amount')}
        error={errors.amount}
        data-autofocus
        className="app-num !h-14 !text-[22px] font-semibold"
      />
      <TextField
        label="Description"
        placeholder={values.type === 'income' ? 'December salary' : 'Groceries'}
        maxLength={120}
        value={values.title}
        onChange={set('title')}
        error={errors.title}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" error={errors.categoryId}>
          {(ids) => <Select {...ids} value={values.categoryId} options={categoryOptions} onChange={set('categoryId')} />}
        </Field>
        <Field label="Account" error={errors.accountId}>
          {(ids) => <Select {...ids} value={accountId} options={accountOptions} onChange={set('accountId')} />}
        </Field>
      </div>
      <TextField label="Date" type="date" max={localToday()} value={values.date} onChange={set('date')} error={errors.date} />
      <Field label="Notes" optional error={errors.notes}>
        {(ids) => (
          <textarea {...ids} rows={2} maxLength={500} value={values.notes} onChange={(e) => set('notes')(e.target.value)} className="app-input" />
        )}
      </Field>
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">
        {transaction ? 'Save changes' : `Add ${values.type}`}
      </Button>
    </form>
  );
};

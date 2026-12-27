import React from 'react';
import { currencySymbol, parseAmount } from '../lib/format';
import { useSaveAccount, useUser } from '../lib/queries';
import { ACCOUNT_TYPES, type Account, type AccountType } from '../lib/types';
import { useForm } from '../lib/useForm';
import { Button, Field, FormError, Select, TextField, toast } from '../ui';

const TYPE_OPTIONS = ACCOUNT_TYPES.map((t) => ({ value: t, label: t }));

export const AccountForm: React.FC<{ account?: Account; onDone: () => void }> = ({ account, onDone }) => {
  const user = useUser();
  const save = useSaveAccount();
  const form = useForm({
    name: account?.name || '',
    type: (account?.type || 'Bank Account') as AccountType,
    balance: account ? String(Math.abs(account.balance)) : '',
    // A bank account can be overdrawn and a card can be in credit.
    negative: account ? account.balance < 0 : false,
    institution: account?.institution || '',
    lastFour: account?.lastFour || ''
  });
  const { values, set, errors } = form;
  const isCard = values.type === 'Credit Card';

  const submit = form.submit(
    (v) => ({
      name: !v.name.trim() && 'Give the account a name.',
      balance: v.balance.trim() !== '' && parseAmount(v.balance) === null && 'Enter a number with at most two decimals.',
      lastFour: v.lastFour !== '' && !/^\d{4}$/.test(v.lastFour) && 'Enter exactly four digits.'
    }),
    async ({ negative, balance: typed, ...v }) => {
      const amount = parseAmount(typed) || 0;
      const balance = negative && amount ? -amount : amount;
      // An untouched balance is not sent: a transaction may have changed it since the form opened.
      const change = !account ? { balance } : balance !== account.balance ? { balance, previousBalance: account.balance } : {};
      await save.mutateAsync({ ...v, ...change, id: account?.id, name: v.name.trim() });
      toast.success(account ? 'Account updated' : 'Account added');
      onDone();
    }
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <TextField label="Account name" placeholder="Everyday account" maxLength={60} value={values.name} onChange={set('name')} error={errors.name} data-autofocus />
      <Field label="Type" error={errors.type}>
        {(ids) => (
          <Select
            {...ids}
            value={values.type}
            options={TYPE_OPTIONS}
            onChange={(type) => form.setValues((v) => ({ ...v, type: type as AccountType, negative: account ? v.negative : type === 'Credit Card' }))}
          />
        )}
      </Field>
      <TextField
        label={values.negative ? 'Amount owed' : 'Current balance'}
        prefix={currencySymbol(user.currency)}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={values.balance}
        onChange={set('balance')}
        error={errors.balance}
        hint={account ? 'Changing this corrects the balance without adding a transaction.' : undefined}
        className="app-num"
      />
      <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px] text-mid">
        <input type="checkbox" checked={values.negative} onChange={(e) => set('negative')(e.target.checked)} className="h-4 w-4 accent-[#7C6FF0]" />
        {isCard ? 'I owe this amount on the card' : 'This account is overdrawn'}
      </label>
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <TextField label="Bank or provider" optional maxLength={60} value={values.institution} onChange={set('institution')} error={errors.institution} />
        <TextField label="Last 4 digits" inputMode="numeric" maxLength={4} autoComplete="off" value={values.lastFour} onChange={set('lastFour')} error={errors.lastFour} />
      </div>
      <FormError>{form.formError}</FormError>
      <Button type="submit" variant="primary" busy={form.busy} className="w-full">{account ? 'Save changes' : 'Add account'}</Button>
    </form>
  );
};

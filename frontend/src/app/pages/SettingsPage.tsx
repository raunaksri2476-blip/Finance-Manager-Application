import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { CURRENCIES, DATE_FORMATS, formatDate, localToday } from '../lib/format';
import { confirm, openForm } from '../lib/overlays';
import { ME_KEY, enterSession, queryClient, useCategories, useDeleteCategory, useUser } from '../lib/queries';
import type { Category, FlowType, User } from '../lib/types';
import { useForm } from '../lib/useForm';
import { checkPassword } from '../lib/password';
import { Button, Card, Dialog, ErrorState, Field, FormError, IconButton, PageHeader, PasswordField, Segmented, Select, SkeletonRows, TextField, toast } from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';

const ProfileSection: React.FC = () => {
  const user = useUser();
  const form = useForm({ name: user.name, email: user.email, phone: user.phone, currency: user.currency, dateFormat: user.dateFormat });
  const { values, set, errors } = form;
  const changed = (Object.keys(values) as (keyof typeof values)[]).some((k) => values[k] !== user[k]);
  const submit = form.submit(
    (v) => ({ name: !v.name.trim() && 'Enter your name.', email: !/^\S+@\S+\.\S+$/.test(v.email.trim()) && 'Enter a valid email address.' }),
    async (v) => {
      const { user: saved } = await api.put<{ user: User }>('/auth/profile', { ...v, name: v.name.trim(), email: v.email.trim() });
      const currencyChanged = saved.currency !== user.currency;
      queryClient.setQueryData(ME_KEY, saved);
      // Insights are written by the server in the chosen currency.
      if (currencyChanged) void queryClient.invalidateQueries({ queryKey: ['reports'] });
      form.setValues({ name: saved.name, email: saved.email, phone: saved.phone, currency: saved.currency, dateFormat: saved.dateFormat });
      toast.success('Profile saved');
    }
  );
  return (
    <Card order={2} title="Profile and preferences">
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" autoComplete="name" maxLength={60} value={values.name} onChange={set('name')} error={errors.name} />
          <TextField label="Phone" optional type="tel" autoComplete="tel" maxLength={20} value={values.phone} onChange={set('phone')} error={errors.phone} />
        </div>
        <TextField label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} hint="You sign in with this address." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Currency" hint="Amounts keep their number. They are not converted.">
            {(ids) => <Select {...ids} value={values.currency} onChange={set('currency')} options={CURRENCIES.map((c) => ({ value: c.code, label: c.name, hint: c.code }))} />}
          </Field>
          <Field label="Date format">
            {(ids) => <Select {...ids} value={values.dateFormat} onChange={set('dateFormat')} options={DATE_FORMATS.map((f) => ({ value: f, label: formatDate(localToday(), f), hint: f }))} />}
          </Field>
        </div>
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy} disabled={!changed}>Save changes</Button>
      </form>
    </Card>
  );
};

const CategoriesSection: React.FC = () => {
  const [type, setType] = useState<FlowType>('expense');
  const { data, error, isError, refetch } = useCategories();
  const remove = useDeleteCategory();
  const askDelete = (c: Category) =>
    confirm({
      title: `Delete ${c.name}?`,
      description: 'Its transactions move to “Other”, and a budget for this category is removed.',
      confirmLabel: 'Delete category',
      run: async () => {
        const { movedTransactions: n } = await remove.mutateAsync(c.id);
        toast.success(n ? `Category deleted, ${n} ${n === 1 ? 'transaction' : 'transactions'} moved to Other` : 'Category deleted');
      }
    });
  return (
    <Card order={2} title="Categories" action={<Button size="sm" onClick={() => openForm({ kind: 'category', type })}><Plus className="h-4 w-4" /> Add</Button>}>
      <Segmented label="Type" size="sm" value={type} onChange={setType} options={[{ value: 'expense', label: 'Expenses' }, { value: 'income', label: 'Income' }]} />
      {!data ? (isError ? <ErrorState error={error} onRetry={() => void refetch()} /> : <SkeletonRows rows={5} />) : (
        <ul className="mt-3">
          {data.filter((c) => c.type === type).map((c) => (
            <li key={c.id} className="flex h-14 items-center gap-3.5 border-b border-line last:border-0">
              <CategoryIcon icon={c.icon} color={c.color} size="sm" />
              <span className="min-w-0 flex-1 truncate text-[14px]">{c.name}{c.isEssential && <span className="ml-2.5 text-[12px] text-low">Essential</span>}</span>
              <IconButton label={`Edit ${c.name}`} onClick={() => openForm({ kind: 'category', item: c })}><Pencil className="h-4 w-4" /></IconButton>
              {!c.isFallback && <IconButton label={`Delete ${c.name}`} onClick={() => askDelete(c)} className="-ml-2 hover:!text-coral"><Trash2 className="h-4 w-4" /></IconButton>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

const PasswordSection: React.FC = () => {
  const form = useForm({ currentPassword: '', newPassword: '', repeat: '' });
  const { values, set, errors } = form;
  const submit = form.submit(
    (v) => ({
      currentPassword: !v.currentPassword && 'Enter your current password.',
      newPassword: checkPassword(v.newPassword),
      repeat: v.repeat !== v.newPassword && 'The two passwords do not match.'
    }),
    async ({ currentPassword, newPassword }) => {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      form.setValues({ currentPassword: '', newPassword: '', repeat: '' });
      toast.success('Password changed. Other devices are signed out.');
    }
  );
  return (
    <Card order={2} title="Change password">
      <form onSubmit={submit} noValidate className="max-w-[420px] space-y-4">
        <PasswordField label="Current password" autoComplete="current-password" value={values.currentPassword} onChange={set('currentPassword')} error={errors.currentPassword} />
        <PasswordField label="New password" autoComplete="new-password" value={values.newPassword} onChange={set('newPassword')} error={errors.newPassword} hint="At least 8 characters with a letter and a number." />
        <PasswordField label="Repeat new password" autoComplete="new-password" value={values.repeat} onChange={set('repeat')} error={errors.repeat} />
        <FormError>{form.formError}</FormError>
        <Button type="submit" variant="primary" busy={form.busy}>Change password</Button>
      </form>
    </Card>
  );
};

const DeleteAccountForm: React.FC<{ onCancel: () => void }> = ({ onCancel }) => {
  const form = useForm({ password: '' });
  const submit = form.submit(
    (v) => ({ password: !v.password && 'Enter your password to confirm.' }),
    async (v) => {
      await api.delete('/auth/me', v);
      toast.success('Your account and all its data were deleted');
      enterSession(null);
    }
  );
  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <PasswordField label="Your password" autoComplete="current-password" value={form.values.password} onChange={form.set('password')} error={form.errors.password} data-autofocus />
      <FormError>{form.formError}</FormError>
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="danger" busy={form.busy}>Delete everything</Button>
      </div>
    </form>
  );
};

const SessionSection: React.FC = () => {
  const [deleting, setDeleting] = useState(false);
  const signOutOthers = () =>
    confirm({
      title: 'Sign out other devices?',
      description: 'You stay signed in here. Every other device has to sign in again.',
      confirmLabel: 'Sign them out',
      run: async () => {
        await api.post('/auth/logout-others');
        toast.success('Other devices are signed out');
      }
    });
  return (
    <>
      <Card order={3} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="vq-display text-[16px]">Other devices</h2>
          <p className="mt-1 text-[13.5px] text-mid">Lost a phone or used a shared computer? End those sessions.</p>
        </div>
        <Button onClick={signOutOthers}>Sign out other devices</Button>
      </Card>
      <Card order={4} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="vq-display text-[16px]">Delete your account</h2>
          <p className="mt-1 text-[13.5px] text-mid">Removes your profile and all financial data for good.</p>
        </div>
        <Button variant="danger" onClick={() => setDeleting(true)}>Delete account</Button>
      </Card>
      <Dialog open={deleting} onClose={() => setDeleting(false)} title="Delete your account?" description="Every account, transaction, budget and goal is erased. This cannot be undone." size="sm">
        <DeleteAccountForm onCancel={() => setDeleting(false)} />
      </Dialog>
    </>
  );
};

type Tab = 'profile' | 'categories' | 'security';

const SettingsPage: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('tab');
  const tab: Tab = wanted === 'categories' || wanted === 'security' ? wanted : 'profile';
  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader title="Settings" />
      <Segmented
        label="Settings"
        value={tab}
        onChange={(t) => setParams(t === 'profile' ? {} : { tab: t }, { replace: true })}
        options={[{ value: 'profile', label: 'Profile' }, { value: 'categories', label: 'Categories' }, { value: 'security', label: 'Security' }]}
        className="mb-5 max-sm:w-full"
      />
      <div className="space-y-4 md:space-y-5">
        {tab === 'profile' && <ProfileSection />}
        {tab === 'categories' && <CategoriesSection />}
        {tab === 'security' && <><PasswordSection /><SessionSection /></>}
      </div>
    </div>
  );
};
export default SettingsPage;

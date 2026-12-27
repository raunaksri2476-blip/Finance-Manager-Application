import React, { useState } from 'react';
import { Wallet } from 'lucide-react';
import { AccountForm } from '../forms/AccountForm';
import { BudgetForm } from '../forms/BudgetForm';
import { CategoryForm } from '../forms/CategoryForm';
import { ContributionForm, GoalForm } from '../forms/GoalForm';
import { TransactionForm } from '../forms/TransactionForm';
import { closeConfirmation, closeForm, openForm, useOverlays, type Confirmation, type Form } from '../lib/overlays';
import { useAccounts } from '../lib/queries';
import { Button, ConfirmDialog, Dialog, EmptyState, toast } from '../ui';

const titleOf = (form: Form) => {
  if (form.kind === 'contribution') return `Add to ${form.item.name}`;
  return `${form.item ? 'Edit' : 'New'} ${form.kind}`;
};

const FormBody: React.FC<{ form: Form }> = ({ form }) => {
  const { data: accounts } = useAccounts();
  switch (form.kind) {
    case 'transaction':
      if (accounts?.length === 0) {
        return (
          <EmptyState
            compact
            icon={Wallet}
            title="Add an account first"
            action={<Button variant="primary" onClick={() => openForm({ kind: 'account' })}>Add an account</Button>}
          >
            Every transaction belongs to an account, such as your bank account or cash.
          </EmptyState>
        );
      }
      return <TransactionForm transaction={form.item} onDone={closeForm} />;
    case 'account':
      return <AccountForm account={form.item} onDone={closeForm} />;
    case 'budget':
      return <BudgetForm budget={form.item} onDone={closeForm} />;
    case 'goal':
      return <GoalForm goal={form.item} onDone={closeForm} />;
    case 'contribution':
      return <ContributionForm goal={form.item} onDone={closeForm} />;
    case 'category':
      return <CategoryForm category={form.item} type={form.type} onDone={closeForm} />;
  }
};

const Confirming: React.FC<{ confirmation: Confirmation | null }> = ({ confirmation }) => {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await confirmation!.run();
      closeConfirmation();
    } catch (err) {
      toast.error(err);
    } finally {
      setBusy(false);
    }
  };
  return (
    <ConfirmDialog
      open={Boolean(confirmation)}
      onClose={closeConfirmation}
      onConfirm={run}
      busy={busy}
      title={confirmation?.title || ''}
      description={confirmation?.description || ''}
      confirmLabel={confirmation?.confirmLabel || ''}
    />
  );
};

export const Overlays: React.FC = () => {
  const { form, confirmation } = useOverlays();
  return (
    <>
      <Dialog open={Boolean(form)} onClose={closeForm} title={form ? titleOf(form) : ''}>
        {form && <FormBody key={form.kind} form={form} />}
      </Dialog>
      <Confirming confirmation={confirmation} />
    </>
  );
};

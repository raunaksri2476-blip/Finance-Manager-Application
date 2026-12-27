import React from 'react';
import { Link } from 'react-router-dom';
import { Banknote, CreditCard, Landmark, PiggyBank, Plus, TrendingUp, Wallet } from 'lucide-react';
import { useMoney } from '../lib/money';
import { confirm, openForm } from '../lib/overlays';
import { useAccounts, useDeleteAccount } from '../lib/queries';
import type { Account, AccountType } from '../lib/types';
import { CardMenu } from '../parts/CardMenu';
import { AnimatedMoney, Button, Card, EmptyState, ErrorState, PageHeader, Skeleton, toast } from '../ui';

const ICONS: Record<AccountType, React.ElementType> = {
  'Bank Account': Landmark, 'Savings Account': PiggyBank, Cash: Banknote, 'Credit Card': CreditCard,
  Wallet, Investment: TrendingUp, Other: Wallet
};

const AccountsPage: React.FC = () => {
  const money = useMoney();
  const { data, error, isError, refetch } = useAccounts();
  const remove = useDeleteAccount();

  const askDelete = (a: Account) =>
    confirm({
      title: `Delete ${a.name}?`,
      description: a.transactionCount
        ? `This also deletes its ${a.transactionCount} ${a.transactionCount === 1 ? 'transaction' : 'transactions'}, which changes your reports and budgets. This cannot be undone.`
        : 'This account has no transactions. This cannot be undone.',
      confirmLabel: 'Delete account',
      run: async () => {
        await remove.mutateAsync(a.id);
        toast.success('Account deleted');
      }
    });

  const assets = data?.reduce((s, a) => s + Math.max(0, a.balance), 0) || 0;
  const owed = data?.reduce((s, a) => s + Math.max(0, -a.balance), 0) || 0;

  return (
    <>
      <PageHeader title="Accounts" subtitle="Where your money is right now.">
        <Button variant="primary" onClick={() => openForm({ kind: 'account' })}><Plus className="h-4 w-4" /> Add account</Button>
      </PageHeader>
      {!data && isError && <ErrorState error={error} onRetry={() => void refetch()} />}
      {!data && !isError && (
        <div className="space-y-5" role="status" aria-label="Loading accounts">
          <Card className="h-[122px]"><Skeleton className="h-4 w-24" /><Skeleton className="mt-4 h-8 w-44" /></Card>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Card key={i} className="h-[190px]"><Skeleton className="h-10 w-10 !rounded-xl" /></Card>)}</div>
        </div>
      )}
      {data?.length === 0 && (
        <Card order={1}>
          <EmptyState icon={Wallet} title="Add your first account" action={<Button variant="primary" onClick={() => openForm({ kind: 'account' })}>Add an account</Button>}>
            Start with the account you use every day. You only enter a name and its balance.
          </EmptyState>
        </Card>
      )}
      {data && data.length > 0 && (
        <div className="space-y-5">
          <Card order={1} className="app-card-hero">
            <dl className="flex flex-wrap items-end gap-x-12 gap-y-5">
              <div className="max-sm:basis-full">
                <dt className="text-[13.5px] text-mid">Total balance</dt>
                <dd><AnimatedMoney value={assets - owed} format={money.full} className="vq-display app-num mt-1.5 block text-[34px] leading-none md:text-[38px]" /></dd>
              </div>
              <div>
                <dt className="text-[13px] text-low">You own</dt>
                <dd className="app-num mt-1 text-[17px] font-medium text-mint">{money.full(assets)}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-low">You owe</dt>
                <dd className={`app-num mt-1 text-[17px] font-medium ${owed ? 'text-coral' : ''}`}>{money.full(owed)}</dd>
              </div>
            </dl>
          </Card>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {data.map((a, i) => {
              const Icon = ICONS[a.type];
              return (
                <li key={a.id} className="app-card app-card-link app-rise flex min-h-[190px] flex-col p-5" style={{ '--i': i + 2 } as React.CSSProperties}>
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-iris/[0.12] text-iris-soft"><Icon className="h-[18px] w-[18px]" strokeWidth={1.8} /></span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-[14.5px] font-medium">{a.name}</h2>
                      <p className="mt-0.5 truncate text-[12.5px] text-low">{[a.institution || a.type, a.lastFour && `•• ${a.lastFour}`].filter(Boolean).join(' · ')}</p>
                    </div>
                    <CardMenu name={a.name} onEdit={() => openForm({ kind: 'account', item: a })} onDelete={() => askDelete(a)} />
                  </div>
                  <div className="mt-auto pt-6">
                    <div className={`app-num text-[24px] font-semibold ${a.balance < 0 ? 'text-coral' : ''}`}>{money.full(a.balance)}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[12.5px] text-low">
                      <span>{a.balance < 0 ? (a.type === 'Credit Card' ? 'Owed on this card' : 'Overdrawn') : 'Available'}</span>
                      <Link to={`/transactions?accountId=${a.id}`} className="rounded transition-colors hover:text-hi">
                        {a.transactionCount} {a.transactionCount === 1 ? 'transaction' : 'transactions'}
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
};
export default AccountsPage;

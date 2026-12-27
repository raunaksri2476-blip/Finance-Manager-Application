import React, { memo } from 'react';
import { formatDay } from '../lib/format';
import { useMoney } from '../lib/money';
import { openForm } from '../lib/overlays';
import type { Transaction } from '../lib/types';
import { CategoryIcon } from '../ui/CategoryIcon';

interface Props {
  transaction: Transaction;
  /** The date is left out where rows already sit under one. */
  showDate?: boolean;
  children?: React.ReactNode;
}

/** One transaction. Selecting it opens it for editing. */
export const TransactionRow: React.FC<Props> = memo(({ transaction: t, showDate = false, children }) => {
  const money = useMoney();
  const details = [t.category?.name || 'Uncategorised', t.account.name, showDate && formatDay(t.date)].filter(Boolean).join(' · ');
  return (
    <li className="group relative flex h-16 items-center gap-2">
      <button
        type="button"
        onClick={() => openForm({ kind: 'transaction', item: t })}
        aria-label={`Edit ${t.title}`}
        className="absolute -inset-x-2.5 inset-y-0.5 rounded-xl transition-colors duration-100 hover:bg-white/[0.035] active:bg-white/[0.06]"
      />
      <span className="pointer-events-none relative flex min-w-0 flex-1 items-center gap-3.5">
        <CategoryIcon icon={t.category?.icon} color={t.category?.color} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium">{t.title}</span>
          <span className="mt-0.5 block truncate text-[12.5px] text-low">{details}</span>
        </span>
        <span className={`app-num text-[14px] font-medium ${t.type === 'income' ? 'text-mint' : ''}`}>
          {money.signed(t.type === 'income' ? t.amount : -t.amount)}
        </span>
      </span>
      {children && <span className="relative flex-shrink-0">{children}</span>}
    </li>
  );
});
TransactionRow.displayName = 'TransactionRow';

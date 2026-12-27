import React, { memo } from 'react';
import { Trash2 } from 'lucide-react';
import { formatDay } from '../lib/format';
import { useMoney } from '../lib/money';
import { openForm } from '../lib/overlays';
import type { Transaction } from '../lib/types';
import { IconButton } from '../ui/Button';
import { CategoryIcon } from '../ui/CategoryIcon';

interface Props {
  transaction: Transaction;
  /** The date is left out where rows already sit under one. */
  showDate?: boolean;
  /** Adds a delete button. Pass a stable function, so unchanged rows never render again. */
  onDelete?: (t: Transaction) => void;
}

/** One transaction. Selecting it opens it for editing. */
export const TransactionRow: React.FC<Props> = memo(({ transaction: t, showDate = false, onDelete }) => {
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
      {onDelete && (
        <IconButton label={`Delete ${t.title}`} onClick={() => onDelete(t)} className="relative -mr-2 text-low transition-opacity hover:!text-coral focus-visible:opacity-100 group-hover:opacity-100 md:opacity-0">
          <Trash2 className="h-4 w-4" />
        </IconButton>
      )}
    </li>
  );
});
TransactionRow.displayName = 'TransactionRow';

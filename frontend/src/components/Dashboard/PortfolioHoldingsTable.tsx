import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Clock,
  Landmark,
  PiggyBank,
  CreditCard,
  Wallet,
  TrendingUp,
  Plus
} from 'lucide-react';
import { Account, Transaction } from '../../types';
import { formatINR } from '../../utils/formatters';

interface PortfolioHoldingsTableProps {
  accounts: Account[];
  transactions: Transaction[];
  searchQuery?: string;
  onAddAccount: () => void;
  onSelectAccount: (account: Account) => void;
}

type SortKey = 'name' | 'balance' | 'allocation' | 'dailyChange' | 'weeklyChange';
type AccountFilter = 'all' | Account['type'];

const ACCOUNT_TYPE_LABELS: Record<Account['type'], string> = {
  savings: 'SAVINGS',
  checking: 'CHECKING',
  investment: 'INVEST',
  cash: 'CASH',
  credit: 'CREDIT'
};

const getAccountIcon = (type: Account['type']) => {
  switch (type) {
    case 'savings':
      return PiggyBank;
    case 'investment':
      return TrendingUp;
    case 'credit':
      return CreditCard;
    case 'cash':
      return Wallet;
    default:
      return Landmark;
  }
};

export const PortfolioHoldingsTable: React.FC<PortfolioHoldingsTableProps> = ({
  accounts,
  transactions,
  searchQuery = '',
  onAddAccount,
  onSelectAccount
}) => {
  const [filterType, setFilterType] = useState<AccountFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('balance');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const rows = useMemo(() => {
    const totalAbsBalance = accounts.reduce((sum, a) => sum + Math.max(0, Number(a.balance) || 0), 0);
    const now = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * oneDayMs;

    const computed = accounts.map((acc) => {
      const bal = Number(acc.balance) || 0;
      const allocation = totalAbsBalance > 0 ? (Math.max(0, bal) / totalAbsBalance) * 100 : 0;

      // Real net cashflow on this account in last 24h & last 7d from actual transactions
      let dailyNet = 0;
      let weeklyNet = 0;

      transactions.forEach((tx) => {
        const matchesAcc =
          tx.accountId === acc.id ||
          (tx.accountName && tx.accountName.toLowerCase() === acc.name.toLowerCase());
        if (!matchesAcc) return;

        const txTime = new Date(tx.date).getTime();
        if (isNaN(txTime)) return;
        const ageMs = now - txTime;
        const signed = tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount);

        if (ageMs >= 0 && ageMs <= oneDayMs) {
          dailyNet += signed;
        }
        if (ageMs >= 0 && ageMs <= sevenDaysMs) {
          weeklyNet += signed;
        }
      });

      const baseForDaily = Math.max(1, Math.abs(bal - dailyNet));
      const baseForWeekly = Math.max(1, Math.abs(bal - weeklyNet));

      const dailyChange = dailyNet !== 0 ? (dailyNet / baseForDaily) * 100 : 0;
      const weeklyChange = weeklyNet !== 0 ? (weeklyNet / baseForWeekly) * 100 : 0;

      return {
        account: acc,
        balance: bal,
        allocation,
        dailyChange,
        weeklyChange,
        dailyNet,
        weeklyNet
      };
    });

    const q = searchQuery.trim().toLowerCase();
    const filtered = computed.filter((r) => {
      if (filterType !== 'all' && r.account.type !== filterType) return false;
      if (q) {
        return (
          r.account.name.toLowerCase().includes(q) ||
          r.account.type.toLowerCase().includes(q) ||
          r.account.accountNumber.toLowerCase().includes(q)
        );
      }
      return true;
    });

    filtered.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = a.account.name.localeCompare(b.account.name);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return filtered;
  }, [accounts, transactions, filterType, sortKey, sortDir, searchQuery]);

  const filterOptions: Array<{ key: AccountFilter; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'savings', label: 'Savings' },
    { key: 'checking', label: 'Checking' },
    { key: 'investment', label: 'Investments' },
    { key: 'cash', label: 'Cash' },
    { key: 'credit', label: 'Credit' }
  ];

  const renderDeltaBadge = (pct: number, net: number) => {
    if (net === 0) {
      return (
        <span className="inline-block px-2 py-0.5 rounded-md bg-[#14171D] border border-[#22252B] text-[11px] text-[#6E7480] font-financial">
          0.00%
        </span>
      );
    }
    const isPos = pct >= 0;
    return (
      <span
        title={`${isPos ? '+' : ''}${formatINR(net)}`}
        className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-medium font-financial border ${
          isPos
            ? 'bg-emerald-500/10 border-emerald-500/20 text-[#34D399]'
            : 'bg-rose-500/10 border-rose-500/20 text-[#F87171]'
        }`}
      >
        {isPos ? `+${pct.toFixed(2)}%` : `${pct.toFixed(2)}%`}
      </span>
    );
  };

  return (
    <div className="bg-[#0D0F12] border border-[#22252B] rounded-2xl overflow-hidden">
      {/* Header Row matching Quantix 'Live Updates / Market Overview' */}
      <div className="px-5 py-4 border-b border-[#1A1D23] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#6E7480]">
            <Clock className="w-3 h-3" />
            <span>Live Ledger</span>
          </div>
          <h3 className="text-[16px] font-medium text-[#F4F5F7] tracking-[-0.01em] mt-0.5">
            Portfolio Overview
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterOptions.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setFilterType(opt.key)}
              className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium transition-colors ${
                filterType === opt.key
                  ? 'bg-[#1C2029] text-[#F4F5F7] border border-[#2E3442]'
                  : 'text-[#767D8A] hover:text-[#D1D5DB] hover:bg-[#14171D] border border-transparent'
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onAddAccount}
            className="ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#14171D] hover:bg-[#1C2029] border border-[#242832] text-[11.5px] font-medium text-[#D1D5DB] hover:text-[#F4F5F7] transition-colors"
          >
            <Plus className="w-3 h-3" />
            <span>Account</span>
          </button>
        </div>
      </div>

      {/* Responsive Table */}
      {rows.length === 0 ? (
        <div className="py-12 px-6 text-center space-y-3">
          <p className="text-xs font-medium text-[#A1A7B3]">
            {accounts.length === 0
              ? 'No accounts or holdings tracked yet.'
              : 'No accounts match the active filter or search.'}
          </p>
          {accounts.length === 0 && (
            <button
              type="button"
              onClick={onAddAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#181B22] hover:bg-[#222630] border border-[#2A2F3B] text-xs font-medium text-[#F4F5F7] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Account</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#0B0D10] border-b border-[#1A1D23] text-[11px] font-medium text-[#6E7480]">
                <th className="py-3 pl-5 pr-3 w-12">No</th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-[#F4F5F7] transition-colors"
                  >
                    <span>Asset / Account</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('balance')}
                    className="inline-flex items-center gap-1 hover:text-[#F4F5F7] transition-colors ml-auto"
                  >
                    <span>Current Value</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('allocation')}
                    className="inline-flex items-center gap-1 hover:text-[#F4F5F7] transition-colors ml-auto"
                  >
                    <span>Allocation</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('dailyChange')}
                    className="inline-flex items-center gap-1 hover:text-[#F4F5F7] transition-colors ml-auto"
                  >
                    <span>Daily Change</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 pl-3 pr-5 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('weeklyChange')}
                    className="inline-flex items-center gap-1 hover:text-[#F4F5F7] transition-colors ml-auto"
                  >
                    <span>Weekly Change</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1D23] text-[12.5px]">
              {rows.map((row, idx) => {
                const Icon = getAccountIcon(row.account.type);
                return (
                  <tr
                    key={row.account.id}
                    onClick={() => onSelectAccount(row.account)}
                    className="hover:bg-[#12151B] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 pl-5 pr-3 text-[11.5px] text-[#646A76] font-financial">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#151820] border border-[#242832] flex items-center justify-center text-[#9CA3AF] flex-shrink-0">
                          <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </div>
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-medium text-[#F4F5F7] truncate">
                            {row.account.name}
                          </span>
                          <span className="text-[10.5px] text-[#646A76] uppercase tracking-wide flex-shrink-0">
                            {ACCOUNT_TYPE_LABELS[row.account.type]} · ••{row.account.accountNumber}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-medium text-[#F4F5F7] font-financial whitespace-nowrap">
                      {formatINR(row.balance)}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <div className="w-12 h-1 rounded-full bg-[#191D24] overflow-hidden hidden sm:block">
                          <div
                            className="h-full rounded-full bg-[#8B85B8]"
                            style={{ width: `${Math.min(100, row.allocation)}%` }}
                          />
                        </div>
                        <span className="text-[12px] text-[#A1A7B3] font-financial w-11 text-right">
                          {row.allocation.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      {renderDeltaBadge(row.dailyChange, row.dailyNet)}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      {renderDeltaBadge(row.weeklyChange, row.weeklyNet)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

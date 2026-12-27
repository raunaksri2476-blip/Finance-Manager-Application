import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, Download, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../lib/api';
import { formatDay } from '../lib/format';
import { useMoney } from '../lib/money';
import { confirm, openForm } from '../lib/overlays';
import {
  toQueryString, useAccounts, useCategories, useDeleteTransaction, useTransactions, type TransactionFilters
} from '../lib/queries';
import type { Transaction } from '../lib/types';
import { useDebounced } from '../lib/useDebounced';
import { TransactionRow } from '../parts/TransactionRow';
import { Button, Card, EmptyState, ErrorState, PageHeader, Segmented, Select, SkeletonRows, TextField, toast } from '../ui';

const SORTS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'highest', label: 'Highest amount' },
  { value: 'lowest', label: 'Lowest amount' }
];
const KEYS = ['search', 'type', 'categoryId', 'accountId', 'from', 'to', 'sort'] as const;

interface DayGroup {
  date: string;
  items: Transaction[];
}

const groupByDay = (items: Transaction[]) => {
  const groups: DayGroup[] = [];
  for (const t of items) {
    const last = groups[groups.length - 1];
    if (last?.date === t.date) last.items.push(t);
    else groups.push({ date: t.date, items: [t] });
  }
  return groups;
};

/** Typing in the search field does not touch the list until new results arrive. */
const DayGroups: React.FC<{ groups: DayGroup[]; onDelete: (t: Transaction) => void }> = memo(({ groups, onDelete }) => (
  <>
    {groups.map((g) => g.items.length > 0 && (
      <section key={g.date || 'all'} className="py-2" style={{ contain: 'layout style' }}>
        {g.date && <h2 className="pb-1 pt-3 text-[12.5px] font-medium text-low">{formatDay(g.date)}</h2>}
        <ul>{g.items.map((t) => <TransactionRow key={t.id} transaction={t} showDate={!g.date} onDelete={onDelete} />)}</ul>
      </section>
    ))}
  </>
));
DayGroups.displayName = 'DayGroups';

const TransactionsPage: React.FC = () => {
  // Filters live in the address, so links, reloads and the back button keep them.
  const [params, setParams] = useSearchParams();
  const filters = useMemo(
    () => Object.fromEntries(KEYS.map((k) => [k, params.get(k) || '']).filter(([, v]) => v)) as TransactionFilters,
    [params]
  );
  const change = useCallback(
    (next: TransactionFilters) =>
      setParams((old) => {
        const merged = new URLSearchParams(old);
        Object.entries(next).forEach(([k, v]) => (v ? merged.set(k, v) : merged.delete(k)));
        return merged;
      }, { replace: true }),
    [setParams]
  );

  const [text, setText] = useState(filters.search || '');
  const settled = useDebounced(text.trim(), 220);
  const written = useRef(filters.search || '');
  useEffect(() => {
    if (settled !== written.current) {
      written.current = settled;
      change({ search: settled });
    }
  }, [settled, change]);
  useEffect(() => {
    // The address changed from elsewhere, such as an insight link.
    if ((filters.search || '') !== written.current) {
      written.current = filters.search || '';
      setText(written.current);
    }
  }, [filters.search]);

  const money = useMoney();
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  const query = useTransactions(filters);
  const remove = useDeleteTransaction();
  const [exporting, setExporting] = useState(false);

  const extra = [filters.categoryId, filters.accountId, filters.from, filters.to].filter(Boolean).length;
  const [showFilters, setShowFilters] = useState(extra > 0);
  const filtered = KEYS.some((k) => k !== 'sort' && filters[k]);

  const pages = query.data?.pages;
  const items = useMemo(() => pages?.flatMap((p) => p.transactions) || [], [pages]);
  const summary = pages?.[0];
  const byDate = !filters.sort || filters.sort === 'newest' || filters.sort === 'oldest';
  const groups = useMemo(() => (byDate ? groupByDay(items) : [{ date: '', items }]), [items, byDate]);

  // The next page loads well before the end of the list comes into view.
  const sentinel = useRef<HTMLDivElement>(null);
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage || !sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && void fetchNextPage(), { rootMargin: '700px' });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const clear = () => {
    written.current = '';
    setText('');
    setParams(filters.sort ? { sort: filters.sort } : {}, { replace: true });
  };
  const exportCsv = async () => {
    setExporting(true);
    try {
      await api.download(`/transactions/export?${toQueryString(filters)}`);
      toast.success('Export downloaded');
    } catch (err) {
      toast.error(err);
    } finally {
      setExporting(false);
    }
  };
  const { mutateAsync: removeOne } = remove;
  const askDelete = useCallback((t: Transaction) =>
    confirm({
      title: 'Delete this transaction?',
      description: `“${t.title}” will be removed and the balance of ${t.account.name} will change by ${money.signed(t.type === 'income' ? -t.amount : t.amount)}.`,
      confirmLabel: 'Delete',
      run: async () => {
        await removeOne(t);
        toast.success('Transaction deleted');
      }
    }), [money, removeOne]);

  const types = [{ value: '', label: 'All' }, { value: 'income', label: 'Income' }, { value: 'expense', label: 'Expenses' }];
  return (
    <>
      <PageHeader title="Transactions" subtitle="Everything that came in and went out.">
        <Button onClick={exportCsv} busy={exporting} disabled={!summary?.total}><Download className="h-4 w-4" /> Export</Button>
        <Button variant="primary" onClick={() => openForm({ kind: 'transaction' })}><Plus className="h-4 w-4" /> Add transaction</Button>
      </PageHeader>

      <div className="app-rise mb-4 space-y-3" style={{ '--i': 1 } as React.CSSProperties}>
        <div className="flex flex-wrap gap-2.5">
          <div className="relative min-w-[200px] flex-1 max-sm:basis-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-low" />
            <input
              type="search"
              aria-label="Search transactions"
              placeholder="Search by description or note"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="app-input !pl-10 !pr-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
              <button type="button" aria-label="Clear search" onClick={() => setText('')} className="absolute right-1 top-1 grid h-9 w-9 place-items-center rounded-lg text-low hover:text-hi">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Segmented label="Type" value={filters.type || ''} onChange={(type) => change({ type, categoryId: '' })} options={types} className="max-sm:flex-1" />
          <Button onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} aria-label={extra ? `Filters, ${extra} active` : 'Filters'} className="max-sm:!px-3.5">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="max-sm:hidden">Filters</span>
            {extra > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-iris px-1 text-[11px] font-semibold text-white">{extra}</span>}
          </Button>
        </div>
        {showFilters && (
          <div className="app-card app-fade grid grid-cols-2 gap-3 p-4 lg:grid-cols-5">
            <Labelled label="Category">
              <Select
                aria-label="Category"
                value={filters.categoryId || ''}
                onChange={(categoryId) => change({ categoryId })}
                options={[{ value: '', label: 'All categories' }, ...categories.filter((c) => !filters.type || c.type === filters.type).map((c) => ({ value: c.id, label: c.name }))]}
              />
            </Labelled>
            <Labelled label="Account">
              <Select
                aria-label="Account"
                value={filters.accountId || ''}
                onChange={(accountId) => change({ accountId })}
                options={[{ value: '', label: 'All accounts' }, ...accounts.map((a) => ({ value: a.id, label: a.name }))]}
              />
            </Labelled>
            <TextField label="From" type="date" max={filters.to} value={filters.from || ''} onChange={(from) => change({ from })} />
            <TextField label="To" type="date" min={filters.from} value={filters.to || ''} onChange={(to) => change({ to })} />
            <div className="col-span-2 lg:col-span-1">
              <Labelled label="Sort by">
                <Select aria-label="Sort by" value={filters.sort || 'newest'} onChange={(sort) => change({ sort: sort === 'newest' ? '' : sort })} options={SORTS} />
              </Labelled>
            </div>
          </div>
        )}
      </div>

      {/* A flat surface: this card grows while scrolling, and a gradient would be painted again each time. */}
      <Card order={2} className="!p-0" style={{ background: '#0F1014' }}>
        <div className="flex min-h-[52px] flex-wrap items-center gap-x-5 gap-y-1 border-b border-line px-5 py-3 text-[13px] text-low md:px-6" aria-live="polite">
          {summary && (
            <>
              <span>{summary.total} {summary.total === 1 ? 'transaction' : 'transactions'}</span>
              <span>In <span className="app-num font-medium text-mint">{money.full(summary.income)}</span></span>
              <span>Out <span className="app-num font-medium text-hi">{money.full(summary.expenses)}</span></span>
              {filtered && <button type="button" onClick={clear} className="ml-auto rounded font-medium text-iris-soft hover:text-hi">Clear filters</button>}
            </>
          )}
        </div>
        <div className={`px-5 md:px-6 ${query.isPlaceholderData ? 'app-stale' : 'app-fresh'}`}>
          {!query.data && query.isPending && <div className="py-2" role="status" aria-label="Loading transactions"><SkeletonRows rows={8} /></div>}
          {!query.data && query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
          {query.data && !items.length && (
            filtered ? (
              <EmptyState icon={Search} title="Nothing matches" action={<Button onClick={clear}>Clear filters</Button>}>Try other words or a wider date range.</EmptyState>
            ) : (
              <EmptyState icon={ArrowLeftRight} title="No transactions yet" action={<Button variant="primary" onClick={() => openForm({ kind: 'transaction' })}>Add your first transaction</Button>}>
                Record what you earn and spend, and your balances stay up to date.
              </EmptyState>
            )
          )}
          <DayGroups groups={groups} onDelete={askDelete} />
          <div ref={sentinel} />
          {isFetchingNextPage && <SkeletonRows rows={3} />}
          {query.isFetchNextPageError && <div className="py-4 text-center"><Button size="sm" onClick={() => void fetchNextPage()}>Load more</Button></div>}
        </div>
      </Card>
    </>
  );
};

const Labelled: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="min-w-0">
    <div className="mb-1.5 text-[13px] font-medium text-mid" aria-hidden="true">{label}</div>
    {children}
  </div>
);
export default TransactionsPage;

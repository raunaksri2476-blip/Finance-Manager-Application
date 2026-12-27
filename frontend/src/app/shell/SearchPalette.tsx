import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { formatDay } from '../lib/format';
import { useMoney } from '../lib/money';
import { openForm, setSearch, useOverlays, type Form } from '../lib/overlays';
import { useTransactionSearch } from '../lib/queries';
import { useDebounced } from '../lib/useDebounced';
import { Dialog } from '../ui';
import { CategoryIcon } from '../ui/CategoryIcon';
import { useNav } from './routes';

interface Entry {
  key: string;
  group: string;
  icon: React.ReactNode;
  label: string;
  hint?: string;
  run: () => void;
}

const ACTIONS: { label: string; form: Form }[] = [
  { label: 'Add transaction', form: { kind: 'transaction' } },
  { label: 'Add account', form: { kind: 'account' } },
  { label: 'Create budget', form: { kind: 'budget' } },
  { label: 'Create goal', form: { kind: 'goal' } }
];
const tile = 'grid h-7 w-7 place-items-center rounded-lg bg-white/[0.05] text-mid';

const PaletteBody: React.FC = () => {
  const navigate = useNavigate();
  const money = useMoney();
  const nav = useNav();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const text = query.trim();
  const search = useDebounced(text, 160);
  const { data } = useTransactionSearch(search);

  const entries = useMemo<Entry[]>(() => {
    const matches = (label: string) => label.toLowerCase().includes(text.toLowerCase());
    const go = (path: string) => () => {
      setSearch(false);
      navigate(path);
    };
    return [
      ...nav.filter((n) => matches(n.label)).map((n) => ({
        key: n.path, group: 'Go to', label: n.label, run: go(n.path),
        icon: <span className={tile}><n.icon className="h-4 w-4" strokeWidth={1.8} /></span>
      })),
      ...ACTIONS.filter((a) => matches(a.label)).map((a) => ({
        key: a.label, group: 'Actions', label: a.label, run: () => openForm(a.form),
        icon: <span className={tile}><Plus className="h-4 w-4" /></span>
      })),
      ...(text.length > 1 ? data?.transactions || [] : []).map((t) => ({
        key: t.id, group: 'Transactions', label: t.title,
        hint: `${formatDay(t.date)}  ${money.signed(t.type === 'income' ? t.amount : -t.amount)}`,
        run: () => openForm({ kind: 'transaction', item: t }),
        icon: <CategoryIcon icon={t.category?.icon} color={t.category?.color} size="sm" />
      }))
    ];
  }, [text, data, navigate, money, nav]);
  const at = Math.min(active, entries.length - 1);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(Math.max(0, Math.min(entries.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      entries[at]?.run();
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search className="h-[18px] w-[18px] flex-shrink-0 text-low" />
        <input
          data-autofocus
          role="combobox"
          aria-label="Search"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={at >= 0 ? `palette-${at}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search transactions, screens and actions"
          autoComplete="off"
          className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-hi !outline-none placeholder:text-low"
        />
      </div>
      <div ref={list} id="palette-list" role="listbox" aria-label="Results" className="h-[min(380px,55dvh)] overflow-y-auto overscroll-contain p-2">
        {entries.map((entry, i) => (
          <React.Fragment key={entry.key}>
            {entry.group !== entries[i - 1]?.group && <div role="presentation" className="px-2.5 pb-1 pt-2.5 text-[12px] text-low">{entry.group}</div>}
            <div
              id={`palette-${i}`}
              role="option"
              aria-selected={i === at}
              onPointerMove={() => i !== at && setActive(i)}
              onClick={entry.run}
              className={`flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-[14px] ${i === at ? 'bg-white/[0.07]' : ''}`}
            >
              {entry.icon}
              <span className="min-w-0 flex-1 truncate">{entry.label}</span>
              {entry.hint && <span className="app-num text-[12.5px] text-low">{entry.hint}</span>}
            </div>
          </React.Fragment>
        ))}
        {!entries.length && <p className="px-3 py-12 text-center text-[13.5px] text-low">Nothing matches “{text}”.</p>}
      </div>
    </>
  );
};

export const SearchPalette: React.FC = () => {
  const { search } = useOverlays();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        // An open form keeps the floor, so nothing typed there is lost.
        if (!document.querySelector('[data-dialog]')) setSearch(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  return (
    <Dialog open={search} onClose={() => setSearch(false)} title="Search" bare>
      <PaletteBody />
    </Dialog>
  );
};

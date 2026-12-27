import React, { memo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Ellipsis, LogOut, Plus } from 'lucide-react';
import { openForm } from '../lib/overlays';
import { useUser } from '../lib/queries';
import { logOut } from '../lib/session';
import { Dialog } from '../ui';
import { ADMIN, NAV } from './routes';

const pick = (...paths: string[]) => paths.map((p) => NAV.find((n) => n.path === p)!);
const LEFT = pick('/dashboard', '/transactions');
const RIGHT = pick('/budgets');
const MORE = pick('/accounts', '/goals', '/reports', '/settings');

const TAB = 'app-press flex h-full flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium';

export const MobileNav: React.FC = memo(() => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const inMore = useUser().isAdmin ? [...MORE, ADMIN] : MORE;
  const [more, setMore] = useState(false);

  const tab = ({ path, label, icon: Icon }: (typeof NAV)[number]) => (
    <Link key={path} to={path} aria-current={pathname === path ? 'page' : undefined} className={`${TAB} ${pathname === path ? 'text-iris-soft' : 'text-low'}`}>
      <Icon className="h-5 w-5" strokeWidth={1.8} />
      {label === 'Transactions' ? 'Activity' : label}
    </Link>
  );
  const go = (path: string) => {
    setMore(false);
    navigate(path);
  };

  return (
    <>
      <nav aria-label="Main" className="app-chrome fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[#0A0B0E] pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="flex h-16 items-center px-1">
          {LEFT.map(tab)}
          <div className="flex flex-1 justify-center">
            <button
              type="button"
              aria-label="Add transaction"
              onClick={() => openForm({ kind: 'transaction' })}
              className="app-press vq-btn-primary grid h-12 w-12 place-items-center rounded-2xl"
            >
              <Plus className="h-[22px] w-[22px]" />
            </button>
          </div>
          {RIGHT.map(tab)}
          <button
            type="button"
            onClick={() => setMore(true)}
            aria-haspopup="dialog"
            className={`${TAB} ${inMore.some((m) => m.path === pathname) ? 'text-iris-soft' : 'text-low'}`}
          >
            <Ellipsis className="h-5 w-5" strokeWidth={1.8} />
            More
          </button>
        </div>
      </nav>
      <Dialog open={more} onClose={() => setMore(false)} title="More">
        <div className="grid grid-cols-2 gap-2.5">
          {inMore.map(({ path, label, icon: Icon }) => (
            <button key={path} type="button" onClick={() => go(path)} className="app-press flex h-[76px] flex-col justify-between rounded-2xl border border-line bg-white/[0.03] p-3.5 text-left text-[14px] font-medium">
              <Icon className="h-[19px] w-[19px] text-iris-soft" strokeWidth={1.8} />
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setMore(false); void logOut(); }}
          className="app-press mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-line text-[14px] text-mid"
        >
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </Dialog>
    </>
  );
});
MobileNav.displayName = 'MobileNav';

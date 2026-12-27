import React, { memo, useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, LogOut, Plus, Search, Settings } from 'lucide-react';
import { VynqroLogoMark } from '../../components/Brand/Logo';
import { timeAgo } from '../lib/format';
import { openForm, setSearch } from '../lib/overlays';
import { useNotifications, useReadNotification, useUser } from '../lib/queries';
import { logOut } from '../lib/session';
import type { Notification } from '../lib/types';
import { Button, EmptyState, IconButton, MenuItem, Popover } from '../ui';

const DOT: Record<Notification['type'], string> = {
  info: 'bg-iris', success: 'bg-mint', warning: 'bg-gold', danger: 'bg-coral'
};
const isMac = /mac|iphone|ipad/i.test(navigator.platform);

const Notifications: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { data } = useNotifications();
  const read = useReadNotification();
  const navigate = useNavigate();
  const close = useCallback(() => setOpen(false), []);
  const unread = data?.unread || 0;
  const items = data?.notifications || [];

  const visit = (n: Notification) => {
    if (!n.isRead) read.mutate(n.id);
    close();
    if (n.link) navigate(n.link);
  };

  return (
    <Popover
      open={open}
      onClose={close}
      className="w-[360px] max-sm:!fixed max-sm:!inset-x-4 max-sm:!top-[60px] max-sm:!w-auto"
      trigger={
        <IconButton
          label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />
          {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-iris ring-2 ring-ink-0" />}
        </IconButton>
      }
    >
      <div className="flex h-12 items-center justify-between border-b border-line pl-4 pr-2">
        <h2 className="text-[14px] font-medium">Notifications</h2>
        {unread > 0 && (
          <Button size="sm" variant="ghost" onClick={() => read.mutate('all')}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>
      {items.length ? (
        <ul className="max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-1.5">
          {items.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => visit(n)} className="flex w-full gap-3 rounded-[10px] p-3 text-left transition-colors duration-100 hover:bg-white/[0.05]">
                <span className={`mt-[7px] h-2 w-2 flex-shrink-0 rounded-full ${n.isRead ? 'bg-white/15' : DOT[n.type]}`} />
                <span className="min-w-0">
                  <span className={`block text-[13.5px] leading-snug ${n.isRead ? 'text-mid' : 'font-medium text-hi'}`}>{n.title}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-relaxed text-low">{n.message}</span>
                  <span className="mt-1 block text-[12px] text-low">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact icon={Bell} title="Nothing new">Budget alerts and goal milestones appear here.</EmptyState>
      )}
    </Popover>
  );
};

const Profile: React.FC = () => {
  const [open, setOpen] = useState(false);
  const user = useUser();
  const navigate = useNavigate();
  const close = useCallback(() => setOpen(false), []);
  const initials = user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <Popover
      open={open}
      onClose={close}
      className="w-60 p-1.5"
      trigger={
        <button
          type="button"
          aria-label="Your account"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="app-press ml-1 grid h-9 w-9 place-items-center rounded-full border border-iris/30 bg-iris/20 text-[12.5px] font-semibold text-iris-soft"
        >
          {initials}
        </button>
      }
    >
      <div className="mb-1.5 border-b border-line px-3 pb-3 pt-2">
        <div className="truncate text-[14px] font-medium">{user.name}</div>
        <div className="truncate text-[12.5px] text-low">{user.email}</div>
      </div>
      <MenuItem icon={Settings} onClick={() => { close(); navigate('/settings'); }}>Settings</MenuItem>
      <MenuItem icon={LogOut} onClick={() => { close(); void logOut(); }}>Log out</MenuItem>
    </Popover>
  );
};

export const Topbar: React.FC = memo(() => (
  <header className="app-chrome sticky top-0 z-20 border-b border-line bg-[#08090B]/[0.97]">
    <div className="mx-auto flex h-[60px] max-w-[1320px] items-center gap-1.5 px-4 md:h-[68px] md:px-8">
      <Link to="/dashboard" aria-label="VYNQRO dashboard" className="mr-auto md:hidden">
        <VynqroLogoMark className="h-[26px] w-[26px]" />
      </Link>
      <button
        type="button"
        onClick={() => setSearch(true)}
        className="app-press mr-auto hidden h-10 w-full max-w-[320px] items-center gap-2.5 rounded-xl border border-line bg-white/[0.025] px-3.5 text-[13.5px] text-low hover:border-line-strong hover:text-mid md:flex"
      >
        <Search className="h-4 w-4" />
        Search or jump to
        <kbd className="ml-auto rounded-md border border-line bg-white/[0.04] px-1.5 py-0.5 font-body text-[11px]">{isMac ? '⌘' : 'Ctrl'} K</kbd>
      </button>
      <IconButton label="Search" onClick={() => setSearch(true)} className="md:hidden">
        <Search className="h-[19px] w-[19px]" strokeWidth={1.8} />
      </IconButton>
      <Notifications />
      <Button size="sm" onClick={() => openForm({ kind: 'transaction' })} className="ml-1.5 !hidden md:!inline-flex">
        <Plus className="h-4 w-4" /> Add transaction
      </Button>
      <Profile />
    </div>
  </header>
));
Topbar.displayName = 'Topbar';

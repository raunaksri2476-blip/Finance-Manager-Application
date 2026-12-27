import React, { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { formatMoment, timeAgo } from '../lib/format';
import { useDemoRequests, useMembers, useUser } from '../lib/queries';
import { useDebounced } from '../lib/useDebounced';
import { DemoRequests } from '../parts/DemoRequests';
import { Button, Card, EmptyState, ErrorState, PageHeader, Segmented, SkeletonRows } from '../ui';

const SORTS = [{ value: 'joined', label: 'Newest' }, { value: 'login', label: 'Last login' }];
const MONTH_MS = 30 * 86400000; // older dates say enough by themselves
const COLUMNS = 'md:grid md:grid-cols-[minmax(0,1fr)_200px_200px] md:items-center md:gap-6';

const Moment: React.FC<{ label: string; at: string | null }> = ({ label, at }) => (
  <div className="flex items-baseline justify-between gap-4 text-[13.5px] md:block">
    <dt className="text-[12.5px] text-low md:sr-only">{label}</dt>
    <dd className="text-right md:text-left">
      {at ? (
        <>
          <time dateTime={at} className="app-num">{formatMoment(at)}</time>
          {Date.now() - Date.parse(at) < MONTH_MS && <span className="ml-2 text-[12.5px] text-low max-sm:hidden md:ml-0 md:mt-0.5 md:block">{timeAgo(at)}</span>}
        </>
      ) : <span className="text-low">Not recorded yet</span>}
    </dd>
  </div>
);

const UserList: React.FC = () => {
  const me = useUser();
  const [text, setText] = useState('');
  const [sort, setSort] = useState('joined');
  const search = useDebounced(text.trim(), 220);
  const query = useMembers({ search, sort });
  const pages = query.data?.pages;
  const summary = pages?.[0];
  const members = pages?.flatMap((p) => p.members) || [];
  const counts: [string, number | undefined][] = [
    ['Users', summary?.total], ['New in the last 7 days', summary?.joinedThisWeek], ['Logged in during the last 7 days', summary?.loggedInThisWeek]
  ];

  return (
    <>
      <Card order={1} className="mb-4">
        <dl className="flex flex-wrap gap-x-12 gap-y-5">
          {counts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-low">{label}</dt>
              <dd className="vq-display app-num mt-1 text-[26px] leading-none">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <div className="app-rise mb-4 flex flex-wrap gap-2.5" style={{ '--i': 2 } as React.CSSProperties}>
        <div className="relative min-w-[200px] flex-1 max-sm:basis-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-low" />
          <input type="search" aria-label="Search users" placeholder="Search by name or email" value={text} onChange={(e) => setText(e.target.value)} className="app-input !pl-10" />
        </div>
        <Segmented label="Sort by" value={sort} onChange={setSort} options={SORTS} className="max-sm:flex-1" />
      </div>
      <Card order={3} className="!p-0">
        <div className={`hidden border-b border-line px-6 py-3 text-[12.5px] text-low ${COLUMNS}`} aria-hidden="true">
          <span>Person</span><span>Joined</span><span>Last login</span>
        </div>
        <div className={`px-5 md:px-6 ${query.isPlaceholderData ? 'app-stale' : 'app-fresh'}`}>
          {!query.data && query.isPending && <div className="py-2" role="status" aria-label="Loading users"><SkeletonRows rows={5} /></div>}
          {!query.data && query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
          {query.data && !members.length && <EmptyState icon={Users} title="Nobody matches">Try another name or email.</EmptyState>}
          <ul className="divide-y divide-line">
            {members.map((m) => (
              <li key={m.id} className={`space-y-3 py-4 md:space-y-0 ${COLUMNS}`}>
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-medium">{m.name}{m.id === me.id && <span className="ml-2 text-[12.5px] font-normal text-iris-soft">You</span>}</div>
                  <div className="mt-0.5 truncate text-[12.5px] text-low" title={m.email}>{m.email}</div>
                </div>
                <dl className="space-y-1.5 md:contents md:space-y-0">
                  <Moment label="Joined" at={m.joinedAt} />
                  <Moment label="Last login" at={m.lastLoginAt} />
                </dl>
              </li>
            ))}
          </ul>
          {query.hasNextPage && (
            <div className="border-t border-line py-4 text-center">
              <Button size="sm" busy={query.isFetchingNextPage} onClick={() => void query.fetchNextPage()}>Show more</Button>
            </div>
          )}
        </div>
      </Card>
      <p className="mt-4 text-[12.5px] text-low">Times are on your own clock. The site started recording logins on 28 December 2026, so earlier ones do not appear.</p>
    </>
  );
};

const AdminPage: React.FC = () => {
  const [view, setView] = useState('users');
  const waiting = useDemoRequests().data?.pages[0].total;
  const views = [{ value: 'users', label: 'Users' }, { value: 'demos', label: waiting ? `Demo requests (${waiting})` : 'Demo requests' }];
  return (
    <>
      <PageHeader
        title="Users"
        subtitle={`${view === 'users' ? 'Everyone who has a VYNQRO account.' : 'People who sent the Book a Demo form on your landing page.'} Only you can see this page.`}
      />
      <Segmented label="Show" value={view} onChange={setView} options={views} className="mb-4 max-sm:flex" />
      {view === 'users' ? <UserList /> : <DemoRequests />}
    </>
  );
};
export default AdminPage;

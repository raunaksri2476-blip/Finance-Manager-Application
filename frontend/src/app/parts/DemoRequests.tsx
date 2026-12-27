import React, { useState } from 'react';
import { CalendarCheck, Trash2 } from 'lucide-react';
import { formatDay, formatMoment } from '../lib/format';
import { useDeleteDemoRequest, useDemoRequests } from '../lib/queries';
import type { DemoRequest } from '../lib/types';
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, IconButton, SkeletonRows, toast } from '../ui';

/** Everything visitors sent with the Book a Demo form, newest first. */
export const DemoRequests: React.FC = () => {
  const query = useDemoRequests();
  const remove = useDeleteDemoRequest();
  const [asked, setAsked] = useState<DemoRequest | null>(null);
  const requests = query.data?.pages.flatMap((p) => p.requests) || [];

  const confirm = () =>
    asked && remove.mutate(asked, {
      onSuccess: () => {
        setAsked(null);
        toast.success('Request deleted');
      },
      onError: (err) => toast.error(err)
    });

  return (
    <>
      <Card order={1} className="!p-0">
        <div className="px-5 md:px-6">
          {!query.data && query.isPending && <div className="py-2" role="status" aria-label="Loading demo requests"><SkeletonRows rows={4} /></div>}
          {!query.data && query.isError && <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
          {query.data && !requests.length && (
            <EmptyState icon={CalendarCheck} title="No demo requests yet">When someone sends the Book a Demo form, it appears here.</EmptyState>
          )}
          <ul className="divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id} className="flex items-start gap-3 py-4">
                <div className="min-w-0 flex-1">
                  <div className="break-words text-[14px] font-medium">
                    {r.name}{r.company && <span className="font-normal text-mid"> · {r.company}</span>}
                  </div>
                  <a href={`mailto:${encodeURIComponent(r.email)}`} className="mt-0.5 inline-block break-all text-[13px] text-iris-soft hover:underline">{r.email}</a>
                  {r.message && <p className="mt-2 whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-mid">{r.message}</p>}
                  <p className="mt-2 text-[12.5px] text-low">
                    Sent <time dateTime={r.sentAt} className="app-num">{formatMoment(r.sentAt)}</time>
                    {r.preferredDate && <> · Prefers <time dateTime={r.preferredDate}>{formatDay(r.preferredDate)}</time></>}
                  </p>
                </div>
                <IconButton label={`Delete the request from ${r.name}`} onClick={() => setAsked(r)} className="-mr-2 -mt-1.5"><Trash2 className="h-4 w-4" /></IconButton>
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
      <p className="mt-4 text-[12.5px] text-low">You do not get an email about new requests, so check here. Email addresses are typed by visitors and are not confirmed.</p>
      <ConfirmDialog
        open={Boolean(asked)} onClose={() => setAsked(null)} onConfirm={confirm} busy={remove.isPending}
        title="Delete this request?" description="The name, email address and message are removed for good." confirmLabel="Delete"
      />
    </>
  );
};

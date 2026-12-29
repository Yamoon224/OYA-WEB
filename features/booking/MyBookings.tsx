'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button, Card, Empty, Failure, Loading, Notice } from '@/components/ui';
import type { Booking, Slot } from '@/lib/api/types';
import { formatDate, formatPrice, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useResource } from '@/features/catalog/hooks';
import { DaySlotPicker } from '@/features/catalog/SlotPicker';
import { useCancelBooking, useMyBookings, useReschedule } from './hooks';
import { downloadIcs } from './ics';

export function MyBookings() {
  const [page, setPage] = useState(1);
  const [now] = useState(() => Date.now());
  const bookings = useMyBookings(page);

  if (bookings.isPending) return <Loading />;
  if (bookings.error) return <Failure error={bookings.error} retry={() => void bookings.refetch()} />;

  const active = (b: Booking) => (b.status === 'pending' || b.status === 'confirmed') && Date.parse(b.ends_at) > now;
  const upcoming = bookings.data.data.filter(active);
  const past = bookings.data.data.filter((b) => !active(b)).reverse();
  const pages = Math.ceil(bookings.data.meta.total / bookings.data.meta.per_page);

  if (bookings.data.meta.total === 0) return <Empty>{t.bookings.empty}</Empty>;

  return (
    <div className="space-y-6">
      {[
        { title: t.bookings.upcoming, items: upcoming },
        { title: t.bookings.past, items: past },
      ].map(
        ({ title, items }) =>
          items.length > 0 && (
            <section key={title} className="space-y-3">
              <h2 className="text-lg font-bold">{title}</h2>
              {items.map((booking) => (
                <Item key={booking.id} booking={booking} active={active(booking)} />
              ))}
            </section>
          ),
      )}
      {pages > 1 && (
        <nav className="flex justify-center gap-2">
          <Button
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            aria-label={t.resource.previousWeek}
          >
            ‹
          </Button>
          <span className="self-center">
            {page} / {pages}
          </span>
          <Button
            variant="secondary"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
            aria-label={t.resource.nextWeek}
          >
            ›
          </Button>
        </nav>
      )}
    </div>
  );
}

function Item({ booking, active }: { booking: Booking; active: boolean }) {
  const [mode, setMode] = useState<'view' | 'cancel' | 'reschedule'>('view');
  const cancel = useCancelBooking();

  return (
    <Card className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold">{booking.resource.name}</h3>
        <span className="rounded-full border px-3 text-sm">{t.status[booking.status]}</span>
      </div>
      <p>
        {formatDate(booking.starts_at, booking.timezone)}, {formatTime(booking.starts_at, booking.timezone)} -{' '}
        {formatTime(booking.ends_at, booking.timezone)}
      </p>
      <p className="text-muted">
        {booking.number} · {booking.party_size} {t.resource.people} · {formatPrice(booking.price)}
      </p>
      {cancel.error && <Notice tone="error">{cancel.error.message}</Notice>}
      {active && mode === 'view' && (
        <div className="flex flex-wrap gap-2">
          {booking.status === 'confirmed' && (
            <RescheduleButton resourceId={booking.resource.id} onClick={() => setMode('reschedule')} />
          )}
          <Button variant="secondary" onClick={() => setMode('cancel')}>
            {t.bookings.cancel}
          </Button>
          <Button variant="secondary" onClick={() => downloadIcs(booking)}>
            {t.booking.calendar}
          </Button>
          <Link
            className="inline-flex min-h-11 items-center px-2 underline"
            href={`/ressources/${booking.resource.id}`}
          >
            {booking.resource.name}
          </Link>
        </div>
      )}
      {mode === 'cancel' && (
        <div className="space-y-2">
          <p>{t.bookings.cancelConfirm}</p>
          <div className="flex gap-2">
            <Button
              variant="danger"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(booking.id, { onSettled: () => setMode('view') })}
            >
              {t.common.confirm}
            </Button>
            <Button variant="secondary" onClick={() => setMode('view')}>
              {t.bookings.keep}
            </Button>
          </div>
        </div>
      )}
      {mode === 'reschedule' && <Reschedule booking={booking} done={() => setMode('view')} />}
    </Card>
  );
}

/** CL-09: moving online is only offered for resources confirmed automatically. */
function RescheduleButton({ resourceId, onClick }: { resourceId: number; onClick: () => void }) {
  const resource = useResource(resourceId);
  if (!resource.data?.auto_confirm) return null;

  return (
    <Button variant="secondary" onClick={onClick}>
      {t.bookings.reschedule}
    </Button>
  );
}

function Reschedule({ booking, done }: { booking: Booking; done: () => void }) {
  const resource = useResource(booking.resource.id);
  const reschedule = useReschedule();
  const [slot, setSlot] = useState<Slot | null>(null);

  if (resource.isPending) return <Loading />;
  if (resource.error) return <Failure error={resource.error} />;

  return (
    <div className="space-y-3">
      {reschedule.error && <Notice tone="error">{reschedule.error.message}</Notice>}
      <DaySlotPicker
        resource={resource.data}
        partySize={booking.party_size}
        selected={slot?.starts_at ?? null}
        onSelect={setSlot}
      />
      <div className="flex gap-2">
        <Button
          disabled={!slot || reschedule.isPending}
          onClick={() => slot && reschedule.mutate({ id: booking.id, startsAt: slot.starts_at }, { onSuccess: done })}
        >
          {t.bookings.reschedule}
        </Button>
        <Button variant="secondary" onClick={done}>
          {t.common.close}
        </Button>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { Button, Card, Failure, Loading, Notice } from '@/components/ui';
import type { Booking } from '@/lib/api/types';
import { formatDate, formatPrice, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { guestToken } from './guest';
import { useBooking, useCancelGuestBooking, useGuestBooking } from './hooks';
import { downloadIcs } from './ics';

const onHashChange = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

export function Confirmation({ id }: { id: string }) {
  // null on the server: the secret only exists in the browser.
  const token = useSyncExternalStore(
    onHashChange,
    () => guestToken(id),
    () => null,
  );
  if (token === null) return <Loading />;
  return token ? <Guest id={id} token={token} /> : <Mine id={id} />;
}

function Mine({ id }: { id: string }) {
  const booking = useBooking(id);

  if (booking.isPending) return <Loading />;
  if (booking.error) return <Failure error={booking.error} retry={() => void booking.refetch()} />;

  return (
    <Summary booking={booking.data}>
      <p>
        <Link className="underline" href="/mes-reservations">
          {t.booking.mine}
        </Link>
      </p>
    </Summary>
  );
}

function Guest({ id, token }: { id: string; token: string }) {
  const booking = useGuestBooking(id, token);
  const cancel = useCancelGuestBooking(id, token);
  const [asking, setAsking] = useState(false);

  if (booking.isPending) return <Loading />;
  if (booking.error) return <Failure error={booking.error} retry={() => void booking.refetch()} />;
  const active = booking.data.status === 'pending' || booking.data.status === 'confirmed';

  return (
    <Summary booking={booking.data}>
      {active && <p className="text-sm text-muted">{t.booking.keepLink}</p>}
      {cancel.error && <Notice tone="error">{cancel.error.message}</Notice>}
      {active &&
        (asking ? (
          <div className="space-y-2">
            <p>{t.bookings.cancelConfirm}</p>
            <div className="flex justify-center gap-2">
              <Button variant="secondary" onClick={() => setAsking(false)}>
                {t.bookings.keep}
              </Button>
              <Button disabled={cancel.isPending} onClick={() => cancel.mutate()}>
                {t.bookings.cancel}
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="secondary" onClick={() => setAsking(true)}>
            {t.bookings.cancel}
          </Button>
        ))}
    </Summary>
  );
}

function Summary({ booking: b, children }: { booking: Booking; children: React.ReactNode }) {
  const active = b.status === 'pending' || b.status === 'confirmed';

  return (
    <Card className="mx-auto max-w-lg space-y-3 text-center">
      <h1 className="text-2xl font-bold">
        {b.status === 'pending' ? t.booking.pending : active ? t.booking.confirmed : t.status[b.status]}
      </h1>
      <p>
        {t.booking.number} : <strong>{b.number}</strong>
      </p>
      <p>{b.resource.name}</p>
      <p>
        {formatDate(b.starts_at, b.timezone)}, {formatTime(b.starts_at, b.timezone)}
      </p>
      <p>
        {formatPrice(b.price)} ({t.booking.payment})
      </p>
      {active && (
        <>
          <p className="text-muted">{t.booking.emailSent}</p>
          <Button variant="secondary" onClick={() => downloadIcs(b)}>
            {t.booking.calendar}
          </Button>
        </>
      )}
      {children}
    </Card>
  );
}

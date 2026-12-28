'use client';

import Link from 'next/link';
import { Button, Card, Failure, Loading } from '@/components/ui';
import { formatDate, formatPrice, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useBooking } from './hooks';
import { downloadIcs } from './ics';

export function Confirmation({ id }: { id: number }) {
  const booking = useBooking(id);

  if (booking.isPending) return <Loading />;
  if (booking.error) return <Failure error={booking.error} retry={() => void booking.refetch()} />;
  const b = booking.data;

  return (
    <Card className="mx-auto max-w-lg space-y-3 text-center">
      <h1 className="text-2xl font-bold">{b.status === 'pending' ? t.booking.pending : t.booking.confirmed}</h1>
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
      <p className="text-muted">{t.booking.emailSent}</p>
      <Button variant="secondary" onClick={() => downloadIcs(b)}>
        {t.booking.calendar}
      </Button>
      <p>
        <Link className="underline" href="/mes-reservations">
          {t.booking.mine}
        </Link>
      </p>
    </Card>
  );
}

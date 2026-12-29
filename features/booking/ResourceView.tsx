'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { Resource, Slot } from '@/lib/api/types';
import { addDays, formatDate, formatPrice, formatTime, today } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { useAvailability, useResource } from '@/features/catalog/hooks';
import { DaySlotPicker } from '@/features/catalog/SlotPicker';
import { saveDraft } from './draft';

export function ResourceView({ id }: { id: number }) {
  const resource = useResource(id);

  if (resource.isPending) return <Loading />;
  if (resource.error) return <Failure error={resource.error} retry={() => void resource.refetch()} />;

  return <Details resource={resource.data} />;
}

function Details({ resource }: { resource: Resource }) {
  const photos = resource.photos.slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold sm:text-3xl">{resource.name}</h1>
      {photos.length > 0 && (
        <ul
          className={`grid gap-2 overflow-hidden rounded-2xl ${
            photos.length > 1 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-1'
          }`}
        >
          {photos.map((photo, index) => (
            <li key={photo.id} className={index === 0 && photos.length > 1 ? 'col-span-2 row-span-2' : ''}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={resource.name} className="aspect-4/3 h-full w-full object-cover" />
            </li>
          ))}
        </ul>
      )}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_24rem]">
        <section className="divide-y divide-muted/20 [&>*]:py-4 [&>*:first-child]:pt-0">
          <div>
            <p className="text-lg font-bold">
              {resource.establishment.name}
              {resource.establishment.address ? `, ${resource.establishment.address}` : ''}
            </p>
            <p className="text-muted">
              {t.resource.capacity} : {resource.capacity} {t.resource.people}
            </p>
          </div>
          {resource.description && <p className="whitespace-pre-line">{resource.description}</p>}
          <p>{fill(t.resource.conditions, { hours: resource.cancellation_hours })}</p>
          {!resource.auto_confirm && (
            <div>
              <Notice>{t.resource.manual}</Notice>
            </div>
          )}
        </section>
        <Card className="space-y-4 rounded-2xl! bg-background! p-6! shadow-xl lg:sticky lg:top-4">
          <p>
            <span className="text-2xl font-bold">{formatPrice(resource.price)}</span>{' '}
            {resource.mode === 'slot' ? t.resource.perSlot : t.resource.perDay}
          </p>
          <Selection resource={resource} />
        </Card>
      </div>
    </div>
  );
}

function Selection({ resource }: { resource: Resource }) {
  const router = useRouter();
  const params = useSearchParams();
  const [partySize, setPartySize] = useState(
    Math.min(resource.capacity, Math.max(1, Number(params.get('personnes')) || 1)),
  );
  const [slot, setSlot] = useState<Slot | null>(null);
  const [from, setFrom] = useState(params.get('date') ?? '');
  const [to, setTo] = useState(from ? addDays(from, 1) : '');
  const isPeriod = resource.mode === 'period';
  const nights = useAvailability(
    resource.id,
    isPeriod ? from : '',
    isPeriod && to > from ? addDays(to, -1) : '',
    partySize,
  );
  const datesFree = nights.data !== undefined && nights.data.length > 0 && nights.data.every((day) => day.available);
  const timeZone = resource.establishment.timezone;
  const ready = isPeriod ? datesFree : slot !== null;

  const proceed = () => {
    saveDraft({
      resourceId: resource.id,
      resourceName: resource.name,
      timeZone,
      partySize,
      price: { ...resource.price, amount: resource.price.amount * (isPeriod ? (nights.data?.length ?? 1) : 1) },
      ...(isPeriod ? { startDate: from, endDate: to } : { startsAt: slot?.starts_at, endsAt: slot?.ends_at }),
    });
    router.push('/reserver');
  };

  return (
    <>
      <h2 className="text-lg font-bold">{isPeriod ? t.resource.chooseDates : t.resource.chooseSlot}</h2>
      <Field
        label={t.booking.partySize}
        type="number"
        min={1}
        max={resource.capacity}
        value={partySize}
        onChange={(e) => {
          setPartySize(Math.min(resource.capacity, Math.max(1, e.target.valueAsNumber || 1)));
          setSlot(null);
        }}
      />
      {isPeriod ? (
        <>
          <Field
            label={t.resource.arrival}
            type="date"
            min={today(timeZone)}
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              if (e.target.value && to <= e.target.value) setTo(addDays(e.target.value, 1));
            }}
          />
          <Field
            label={t.resource.departure}
            type="date"
            min={from ? addDays(from, 1) : today(timeZone)}
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          {nights.error && <Failure error={nights.error} />}
          {nights.data && !datesFree && <Notice tone="error">{t.resource.checkDates}</Notice>}
        </>
      ) : (
        <DaySlotPicker
          resource={resource}
          partySize={partySize}
          initialDate={params.get('date') ?? undefined}
          selected={slot?.starts_at ?? null}
          onSelect={setSlot}
        />
      )}
      {slot && (
        <p className="font-medium" aria-live="polite">
          {formatDate(slot.starts_at, timeZone)}, {formatTime(slot.starts_at, timeZone)} -{' '}
          {formatTime(slot.ends_at, timeZone)}
        </p>
      )}
      <Button className="sticky bottom-2 w-full" disabled={!ready} onClick={proceed}>
        {t.common.continue}
      </Button>
    </>
  );
}

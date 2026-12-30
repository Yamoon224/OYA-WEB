'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Button, buttonClass, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import { Icon, type IconName } from '@/components/ui/Icon';
import type { Resource, Slot } from '@/lib/api/types';
import { addDays, formatDate, formatPrice, formatTime, today } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { useAvailability, useResource } from '@/features/catalog/hooks';
import { FavoriteButton } from '@/features/favorites/FavoriteButton';
import { ShareButton } from '@/features/favorites/ShareButton';
import { DaySlotPicker } from '@/features/catalog/SlotPicker';
import { TypeBadge } from '@/features/catalog/TypeBadge';
import { saveDraft } from './draft';
import { RatingSummary, Reviews } from '@/features/reviews/Reviews';
import { Gallery } from './Gallery';
import { Immersive } from './Immersive';

export function ResourceView({ id }: { id: string }) {
  const resource = useResource(id);

  if (resource.isPending) return <Loading />;
  if (resource.error) return <Failure error={resource.error} retry={() => void resource.refetch()} />;

  return <Details resource={resource.data} />;
}

function Highlight({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4">
      <Icon name={icon} className="mt-0.5 size-7 text-accent" />
      <span>
        <span className="block font-bold">{title}</span>
        <span className="block text-muted">{children}</span>
      </span>
    </li>
  );
}

const section = 'space-y-4 border-t border-muted/20 pt-8';

/** Long descriptions are folded so that what follows stays within reach. */
function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 220;

  return (
    <section className={section}>
      <h2 className="text-xl font-bold">{t.resource.about}</h2>
      <p className={`max-w-prose whitespace-pre-line ${long && !open ? 'line-clamp-4' : ''}`}>{text}</p>
      {long && (
        <button
          type="button"
          className="min-h-11 font-bold text-accent"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? t.resource.readLess : t.resource.readMore}
        </button>
      )}
    </section>
  );
}

function Details({ resource }: { resource: Resource }) {
  const slot = resource.mode === 'slot';
  const { establishment, amenities, bedrooms } = resource;
  const unit = slot ? t.resource.perSlot : t.resource.perDay;
  const type = t.resource.types[resource.type as keyof typeof t.resource.types] ?? resource.type;
  const summary = [
    `${resource.capacity} ${resource.capacity > 1 ? t.resource.people : t.resource.person}`,
    bedrooms.length > 0 && `${bedrooms.length} ${bedrooms.length > 1 ? t.resource.bedrooms : t.resource.bedroom}`,
    slot ? fill(t.resource.minutes, { minutes: resource.duration_minutes }) : t.resource.byDay,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/ressources" className="inline-flex min-h-11 items-center gap-1 text-muted hover:text-text">
        <span aria-hidden>←</span> {t.resource.backToList}
      </Link>
      <div className="space-y-5 rounded-3xl border border-muted/15 bg-background p-4 shadow-card sm:p-6">
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={resource.type} />
            <span
              className={`rounded-full px-3 py-0.5 text-sm font-medium ${
                resource.auto_confirm ? 'bg-success/10 text-success' : 'bg-highlight/10 text-highlight'
              }`}
            >
              {resource.auto_confirm ? t.resource.instant : t.resource.onRequest}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <h1 className="text-3xl font-bold sm:text-4xl">{resource.name}</h1>
            <div className="flex flex-wrap items-center gap-1">
              <ShareButton resource={resource} />
              <FavoriteButton resource={resource} />
            </div>
          </div>
          <RatingSummary resourceId={resource.id} />
        </header>
        <Gallery resource={resource} />
        <Immersive resource={resource} />
      </div>
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_26rem]">
        <div className="space-y-8">
          <section className="space-y-1">
            <h2 className="text-2xl font-bold">
              {type} · {establishment.name}
            </h2>
            {establishment.address && <p>{establishment.address}</p>}
            <p className="text-muted">{summary.join(' · ')}</p>
          </section>
          <section className={section}>
            <h2 className="sr-only">{t.resource.highlights}</h2>
            <ul className="space-y-5">
              <Highlight icon="refresh" title={t.resource.freeCancellation}>
                {fill(t.resource.conditions, { hours: resource.cancellation_hours })}
              </Highlight>
              <Highlight icon="check" title={t.resource.confirmation}>
                {resource.auto_confirm ? t.resource.automatic : t.resource.manual}
              </Highlight>
              <Highlight icon="wallet" title={t.booking.payment}>
                {t.resource.noOnlinePayment}
              </Highlight>
            </ul>
          </section>
          {resource.description && <Description text={resource.description} />}
          {bedrooms.length > 0 && (
            <section className={section}>
              <h2 className="text-xl font-bold">{t.resource.sleeping}</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {bedrooms.map((bedroom, index) => (
                  <li
                    key={index}
                    className="space-y-2 rounded-2xl border border-muted/20 bg-background p-5 shadow-card"
                  >
                    <Icon name="bed" className="size-7 text-secondary" />
                    <p className="font-bold">{bedroom.name}</p>
                    <p className="text-muted">{bedroom.beds}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {amenities.length > 0 && (
            <section className={section}>
              <h2 className="text-xl font-bold">{t.resource.offers}</h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {amenities.map((amenity) => (
                  <li key={amenity} className="flex items-center gap-4">
                    <Icon name={amenity} className="size-6 text-secondary" />
                    {t.resource.amenities[amenity]}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {(establishment.phone || establishment.email) && (
            <section className={section}>
              <h2 className="text-xl font-bold">{t.resource.contact}</h2>
              {establishment.phone && <p>{establishment.phone}</p>}
              {establishment.email && <p>{establishment.email}</p>}
            </section>
          )}
          <Reviews resourceId={resource.id} />
        </div>
        <BookingBar price={formatPrice(resource.price)} unit={unit} />
        <div id="reservation" className="scroll-mt-24 lg:sticky lg:top-24">
          <Card className="space-y-4 rounded-3xl! bg-background! p-5! shadow-lift sm:p-6!">
            <p className="border-b border-muted/20 pb-3">
              <span className="text-3xl font-bold text-accent">{formatPrice(resource.price)}</span>{' '}
              <span className="text-muted">{unit}</span>
            </p>
            <Selection resource={resource} />
          </Card>
        </div>
      </div>
    </div>
  );
}

/** Keeps booking one tap away until the form itself comes into view. */
function BookingBar({ price, unit }: { price: string; unit: string }) {
  const [before, setBefore] = useState(true);

  useEffect(() => {
    const form = document.getElementById('reservation');
    if (!form || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) =>
      setBefore(!!entry && !entry.isIntersecting && entry.boundingClientRect.top > 0),
    );
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  if (!before) return null;

  return (
    <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-20 flex items-center justify-between gap-3 border-t border-muted/20 bg-background px-4 py-2 shadow-lift md:bottom-0 lg:hidden">
      <p>
        <span className="font-bold">{price}</span> <span className="text-sm text-muted">{unit}</span>
      </p>
      <a href="#reservation" className={buttonClass()}>
        {t.resource.book}
      </a>
    </div>
  );
}

function PartySize({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) {
  const set = (next: number) => onChange(Math.min(max, Math.max(1, next || 1)));

  return (
    <div className="flex items-end gap-2">
      <Button variant="secondary" aria-label={t.booking.fewer} disabled={value <= 1} onClick={() => set(value - 1)}>
        −
      </Button>
      <div className="flex-1">
        <Field
          label={t.booking.partySize}
          type="number"
          placeholder={t.placeholders.partySize}
          min={1}
          max={max}
          value={value}
          onChange={(e) => set(e.target.valueAsNumber)}
        />
      </div>
      <Button variant="secondary" aria-label={t.booking.more} disabled={value >= max} onClick={() => set(value + 1)}>
        +
      </Button>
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
  const count = isPeriod ? (nights.data?.length ?? 1) : 1;
  const total = { ...resource.price, amount: resource.price.amount * count };

  const proceed = () => {
    saveDraft({
      resourceId: resource.id,
      resourceName: resource.name,
      timeZone,
      partySize,
      price: total,
      ...(isPeriod ? { startDate: from, endDate: to } : { startsAt: slot?.starts_at, endsAt: slot?.ends_at }),
    });
    router.push('/reserver');
  };

  return (
    <>
      <h2 className="text-lg font-bold">{isPeriod ? t.resource.chooseDates : t.resource.chooseSlot}</h2>
      <PartySize
        value={partySize}
        max={resource.capacity}
        onChange={(value) => {
          setPartySize(value);
          setSlot(null);
        }}
      />
      {isPeriod ? (
        <>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
          </div>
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
      {ready && (
        <dl className="space-y-1 rounded-2xl bg-secondary/10 p-4" aria-live="polite">
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt>{t.booking.date}</dt>
            <dd className="font-medium">
              {slot ? formatDate(slot.starts_at, timeZone) : `${formatDate(`${from}T12:00:00Z`, 'UTC')}`}
            </dd>
          </div>
          <div className="flex flex-wrap justify-between gap-x-3">
            <dt>{slot ? t.booking.time : t.resource.departure}</dt>
            <dd className="font-medium">
              {slot
                ? `${formatTime(slot.starts_at, timeZone)} - ${formatTime(slot.ends_at, timeZone)}`
                : formatDate(`${to}T12:00:00Z`, 'UTC')}
            </dd>
          </div>
          {isPeriod && (
            <div className="flex flex-wrap justify-between gap-x-3">
              <dt>{t.resource.days}</dt>
              <dd className="font-medium">
                {count} × {formatPrice(resource.price)}
              </dd>
            </div>
          )}
          <div className="flex flex-wrap justify-between gap-x-3 border-t border-muted/30 pt-2 text-lg font-bold">
            <dt>{t.resource.total}</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
      )}
      <Button className="w-full rounded-full! text-lg" disabled={!ready} onClick={proceed}>
        {t.resource.book}
      </Button>
      <p className="text-center text-sm text-muted">{t.resource.noOnlinePayment}</p>
    </>
  );
}

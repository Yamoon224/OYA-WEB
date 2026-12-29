import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Resource } from '@/lib/api/types';
import { formatPrice } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import { Icon, type IconName } from '@/components/ui/Icon';
import { FavoriteButton } from '@/features/favorites/FavoriteButton';
import { TypeBadge } from './TypeBadge';

/** First photo of the resource, or its initial while the establishment has not added any. */
export function Photo({ resource, className }: { resource: Resource; className: string }) {
  return resource.photos[0] ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={resource.photos[0].url} alt="" className={`object-cover ${className}`} loading="lazy" />
  ) : (
    <span
      aria-hidden
      className={`flex items-center justify-center bg-linear-to-br from-surface to-muted/30 text-6xl font-bold text-muted ${className}`}
    >
      {resource.name.charAt(0)}
    </span>
  );
}

function Feature({ icon, extra = false, children }: { icon: IconName; extra?: boolean; children: ReactNode }) {
  return (
    // Secondary details are left to the resource page on a phone, to keep the cards short.
    <span className={`items-center gap-2 ${extra ? 'hidden sm:flex' : 'flex'}`}>
      <Icon name={icon} className="size-4 text-accent" />
      <span>{children}</span>
    </span>
  );
}

export function ResourceCard({
  resource,
  href,
  freeSlots = null,
}: {
  resource: Resource;
  href: string;
  freeSlots?: number | null;
}) {
  return (
    // The heart is beside the link, not inside it: a button cannot be nested in a link.
    <div className="relative h-full">
      <Link
        href={href}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-muted/15 bg-background shadow-card transition-shadow hover:shadow-lift"
      >
        <span className="block overflow-hidden">
          <Photo
            resource={resource}
            className="aspect-3/2 w-full sm:aspect-4/3 transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          />
        </span>
        <span className="flex flex-1 flex-col p-4 text-sm">
          <TypeBadge type={resource.type} className="mb-1" />
          <h3 className="text-base font-bold">{resource.name}</h3>
          <span className="mt-2 mb-3 space-y-1.5 text-muted">
            <Feature icon="pin">{resource.establishment.name}</Feature>
            <Feature icon="people">
              {t.resource.capacity} : {resource.capacity}{' '}
              {resource.capacity > 1 ? t.resource.people : t.resource.person}
            </Feature>
            <Feature icon="clock" extra>
              {resource.mode === 'slot'
                ? fill(t.resource.minutes, { minutes: resource.duration_minutes })
                : t.resource.byDay}
            </Feature>
            <Feature icon="check" extra>
              {resource.auto_confirm ? t.resource.instant : t.resource.onRequest}
            </Feature>
            {freeSlots !== null && resource.mode === 'slot' && (
              <span className="flex items-center gap-2 font-medium text-success">
                <Icon name="calendar" className="size-4" />
                {freeSlots} {t.search.slots}
              </span>
            )}
          </span>
          <span className="mt-auto border-t border-muted/15 pt-3">
            <span className="text-base font-bold text-accent">{formatPrice(resource.price)}</span>{' '}
            {resource.mode === 'slot' ? t.resource.perSlot : t.resource.perDay}
          </span>
        </span>
      </Link>
      <span className="absolute top-2 right-2">
        <FavoriteButton resource={resource} overlay />
      </span>
    </div>
  );
}

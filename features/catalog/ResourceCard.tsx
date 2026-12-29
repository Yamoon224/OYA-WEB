import Link from 'next/link';
import type { Resource } from '@/lib/api/types';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';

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
    <Link href={href} className="group flex h-full flex-col gap-2 rounded-2xl">
      <span className="block overflow-hidden rounded-2xl">
        <Photo
          resource={resource}
          className="aspect-square w-full transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
        />
      </span>
      <span className="flex flex-col text-sm">
        <h3 className="text-base font-bold">{resource.name}</h3>
        <span className="text-muted">{resource.establishment.name}</span>
        <span className="text-muted">
          {t.resource.capacity} : {resource.capacity} {t.resource.people}
        </span>
        {freeSlots !== null && resource.mode === 'slot' && (
          <span className="text-success">
            {freeSlots} {t.search.slots}
          </span>
        )}
        <span className="mt-1">
          <span className="font-bold">{formatPrice(resource.price)}</span>{' '}
          {resource.mode === 'slot' ? t.resource.perSlot : t.resource.perDay}
        </span>
      </span>
    </Link>
  );
}

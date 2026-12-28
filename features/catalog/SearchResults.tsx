'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Card, Empty, Failure, Loading } from '@/components/ui';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useSearch } from './hooks';
import { SearchForm } from './SearchForm';

export function SearchResults() {
  const params = useSearchParams();
  const date = params.get('date') ?? '';
  const partySize = Math.max(1, Number(params.get('personnes') ?? 1) || 1);
  const search = useSearch({
    date,
    partySize,
    establishmentId: Number(params.get('etablissement')) || undefined,
    type: params.get('type') ?? undefined,
  });

  return (
    <div className="space-y-6">
      <SearchForm defaults={Object.fromEntries(params.entries())} />
      {search.isPending && <Loading />}
      {search.error && <Failure error={search.error} retry={() => void search.refetch()} />}
      {search.data?.length === 0 && <Empty>{t.search.empty}</Empty>}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {search.data?.map(({ resource, freeSlots }) => (
          <li key={resource.id}>
            <Link
              href={`/ressources/${resource.id}?${new URLSearchParams({ date, personnes: String(partySize) })}`}
              className="block h-full"
            >
              <Card className="h-full space-y-2">
                {resource.photos[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resource.photos[0].url}
                    alt=""
                    className="aspect-video w-full rounded-md object-cover"
                    loading="lazy"
                  />
                )}
                <h2 className="text-lg font-bold">{resource.name}</h2>
                <p className="text-muted">{resource.establishment.name}</p>
                <p>
                  {t.resource.capacity} : {resource.capacity} {t.resource.people}
                </p>
                <p className="font-medium">
                  {formatPrice(resource.price)} {resource.mode === 'slot' ? t.resource.perSlot : t.resource.perDay}
                </p>
                {freeSlots !== null && resource.mode === 'slot' && (
                  <p className="text-accent">
                    {freeSlots} {t.search.slots}
                  </p>
                )}
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

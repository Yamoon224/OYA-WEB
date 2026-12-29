'use client';

import { useSearchParams } from 'next/navigation';
import { Empty, Failure, Loading } from '@/components/ui';
import { t } from '@/lib/i18n';
import { useSearch } from './hooks';
import { ResourceCard } from './ResourceCard';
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
    <div className="space-y-8">
      <SearchForm defaults={Object.fromEntries(params.entries())} />
      <section className="space-y-4">
        <h1 className="text-xl font-bold">
          {t.search.results}
          {search.data ? ` (${search.data.length})` : ''}
        </h1>
        {search.isPending && <Loading />}
        {search.error && <Failure error={search.error} retry={() => void search.refetch()} />}
        {search.data?.length === 0 && <Empty>{t.search.empty}</Empty>}
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {search.data?.map(({ resource, freeSlots }) => (
            <li key={resource.id}>
              <ResourceCard
                resource={resource}
                freeSlots={freeSlots}
                href={`/ressources/${resource.id}?${new URLSearchParams({ date, personnes: String(partySize) })}`}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

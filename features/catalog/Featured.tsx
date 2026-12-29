'use client';

import { Failure, Loading } from '@/components/ui';
import { t } from '@/lib/i18n';
import { useSearch } from './hooks';
import { ResourceCard } from './ResourceCard';

export function Featured() {
  const search = useSearch({ date: '', partySize: 1 });

  if (search.isPending) return <Loading />;
  if (search.error) return <Failure error={search.error} retry={() => void search.refetch()} />;
  if (search.data.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-bold">{t.home.featured}</h2>
      <ul className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {search.data.slice(0, 10).map(({ resource }) => (
          <li key={resource.id}>
            <ResourceCard resource={resource} href={`/ressources/${resource.id}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

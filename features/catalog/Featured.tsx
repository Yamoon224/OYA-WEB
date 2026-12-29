'use client';

import Link from 'next/link';
import { Failure, Loading } from '@/components/ui';
import { fill, t } from '@/lib/i18n';
import { useSearch } from './hooks';
import { ResourceCard } from './ResourceCard';

export function Featured() {
  const search = useSearch({ date: '', partySize: 1 });

  if (search.isPending) return <Loading />;
  if (search.error) return <Failure error={search.error} retry={() => void search.refetch()} />;
  if (search.data.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{t.home.featured}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {search.data.slice(0, 8).map(({ resource }) => (
          <li key={resource.id}>
            <ResourceCard resource={resource} href={`/ressources/${resource.id}`} />
          </li>
        ))}
      </ul>
      <p className="text-center">
        <Link
          href="/ressources"
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-6 font-medium text-on-accent hover:brightness-110"
        >
          {fill(t.home.seeAll, { count: search.data.length })}
        </Link>
      </p>
    </section>
  );
}

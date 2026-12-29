'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Empty, Failure, Loading } from '@/components/ui';
import { t } from '@/lib/i18n';
import { Pagination } from '@/components/ui/Pagination';
import { Banner } from '@/features/marketing/Banner';
import { useSearch } from './hooks';
import { ResourceCard } from './ResourceCard';
import { SearchForm } from './SearchForm';

const PER_PAGE = 8;

export function SearchResults() {
  const router = useRouter();
  const params = useSearchParams();
  const date = params.get('date') ?? '';
  const partySize = Math.max(1, Number(params.get('personnes') ?? 1) || 1);
  const search = useSearch({
    date,
    partySize,
    establishmentId: Number(params.get('etablissement')) || undefined,
    type: params.get('type') ?? undefined,
  });

  const all = search.data ?? [];
  const pages = Math.ceil(all.length / PER_PAGE);
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), Math.max(1, pages));
  const goTo = (number: number) => {
    const next = new URLSearchParams(params.toString());
    next.set('page', String(number));
    router.push(`/ressources?${next.toString()}`);
  };

  return (
    <div className="space-y-8">
      <Banner
        image="catalogue"
        title={t.banners.catalogue.title}
        text={t.banners.catalogue.text}
        className="min-h-48"
      />
      <SearchForm defaults={Object.fromEntries(params.entries())} />
      <section className="space-y-4">
        <h1 className="text-xl font-bold">
          {t.search.results}
          {search.data ? ` (${search.data.length})` : ''}
        </h1>
        {search.isPending && <Loading />}
        {search.error && <Failure error={search.error} retry={() => void search.refetch()} />}
        {search.data?.length === 0 && <Empty>{t.search.empty}</Empty>}
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {all.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(({ resource, freeSlots }) => (
            <li key={resource.id}>
              <ResourceCard
                resource={resource}
                freeSlots={freeSlots}
                href={`/ressources/${resource.id}?${new URLSearchParams({ date, personnes: String(partySize) })}`}
              />
            </li>
          ))}
        </ul>
        <Pagination page={page} pages={pages} onChange={goTo} />
      </section>
      <Banner
        image="stay"
        wide
        title={t.banners.stay.title}
        text={t.banners.stay.text}
        action={{ label: t.banners.stay.action, href: '/ressources?type=apartment' }}
        className="min-h-56"
      />
    </div>
  );
}

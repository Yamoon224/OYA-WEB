'use client';

import Link from 'next/link';
import { buttonClass, Empty, Failure, Loading } from '@/components/ui';
import { ResourceCard } from '@/features/catalog/ResourceCard';
import { t } from '@/lib/i18n';
import { useFavorites } from './hooks';

export function FavoriteList() {
  const favorites = useFavorites();

  if (favorites.isPending) return <Loading />;
  if (favorites.error) return <Failure error={favorites.error} retry={() => void favorites.refetch()} />;
  if (favorites.data.length === 0) {
    return (
      <div className="text-center">
        <Empty>{t.favorites.empty}</Empty>
        <Link href="/ressources" className={buttonClass()}>
          {t.nav.search}
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {favorites.data.map((resource) => (
        <li key={resource.id}>
          <ResourceCard resource={resource} href={`/ressources/${resource.id}`} />
        </li>
      ))}
    </ul>
  );
}

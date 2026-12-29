import type { Metadata } from 'next';
import { FavoriteList } from '@/features/favorites/FavoriteList';
import { SignedIn } from '@/features/shell/Shell';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.favorites.title };

export default function Page() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.favorites.title}</h1>
      <SignedIn path="/mes-favoris">
        <FavoriteList />
      </SignedIn>
    </div>
  );
}

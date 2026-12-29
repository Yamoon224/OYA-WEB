'use client';

import { useRouter } from 'next/navigation';
import { Icon } from '@/components/ui/Icon';
import { useUser } from '@/features/auth/hooks';
import type { Resource } from '@/lib/api/types';
import { fill, t } from '@/lib/i18n';
import { useFavorites, useToggleFavorite } from './hooks';

/** A heart over a card photo, or with its label beside the title. Visitors are asked to sign in. */
export function FavoriteButton({ resource, overlay = false }: { resource: Resource; overlay?: boolean }) {
  const user = useUser();
  const router = useRouter();
  const favorites = useFavorites();
  const toggle = useToggleFavorite();
  const saved = favorites.data?.some((r) => r.id === resource.id) ?? false;

  const press = () => {
    if (!user.data) return router.push(`/connexion?retour=${encodeURIComponent(`/ressources/${resource.id}`)}`);
    toggle.mutate({ resource, saved });
  };

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={overlay ? fill(t.favorites.saveNamed, { name: resource.name }) : undefined}
      onClick={press}
      className={
        overlay
          ? 'inline-flex size-11 items-center justify-center rounded-full text-white drop-shadow-[0_1px_3px_rgb(0_0_0/0.8)] transition-transform hover:scale-110 motion-reduce:transition-none'
          : 'inline-flex min-h-11 items-center gap-2 rounded-2xl px-3 font-medium hover:bg-surface'
      }
    >
      <Icon
        name="heart"
        className={`${overlay ? 'size-7' : 'size-5'} ${
          saved ? 'fill-accent text-accent' : overlay ? 'fill-black/40' : ''
        }`}
      />
      {!overlay && <span className="underline">{saved ? t.favorites.saved : t.favorites.save}</span>}
    </button>
  );
}

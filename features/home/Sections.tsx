'use client';

import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Banner } from '@/features/marketing/Banner';
import { useFilters, useSearch } from '@/features/catalog/hooks';
import { typeLabel } from '@/features/catalog/TypeBadge';
import { fill, t } from '@/lib/i18n';

const resources = (count: number) => fill(count > 1 ? t.home.resources : t.home.resource, { count });

/** One tile per kind of resource, illustrated by the photo of one of them. */
export function Categories() {
  const search = useSearch({ date: '', partySize: 1 });
  const all = (search.data ?? []).map(({ resource }) => resource);
  const types = [...new Set(all.map((resource) => resource.type))];
  if (types.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{t.home.categories}</h2>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {types.map((type) => {
          const of = all.filter((resource) => resource.type === type);
          const photo = of.find((resource) => resource.photos[0])?.photos[0];
          return (
            <li key={type}>
              <Link
                href={`/ressources?type=${type}`}
                className="group relative isolate flex aspect-4/3 items-end overflow-hidden rounded-2xl bg-primary shadow-card"
              >
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.url}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
                  />
                )}
                <span className="w-full bg-linear-to-t from-black/90 via-black/70 to-transparent p-4 pt-12 text-white">
                  <span className="block text-lg font-bold">{typeLabel(type)}</span>
                  <span className="block text-sm">{resources(of.length)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Offers() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Banner
        image="studio"
        title={t.banners.studio.title}
        text={t.banners.studio.text}
        action={{ label: t.banners.studio.action, href: '/ressources?type=studio' }}
        className="min-h-64"
      />
      <Banner
        image="events"
        title={t.banners.events.title}
        text={t.banners.events.text}
        action={{ label: t.banners.events.action, href: '/ressources?type=room' }}
        className="min-h-64"
      />
    </div>
  );
}

export function HowItWorks() {
  const tones = ['bg-accent/10 text-accent', 'bg-secondary/10 text-secondary', 'bg-info/10 text-info'];
  const icons: IconName[] = ['search', 'calendar', 'pin'];

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{t.home.how}</h2>
      <ol className="grid gap-4 sm:grid-cols-3">
        {t.home.steps.map((step, index) => (
          <li key={step.title} className="rounded-2xl border border-muted/15 bg-background p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className={`flex size-14 items-center justify-center rounded-2xl ${tones[index]}`}>
                <Icon name={icons[index] ?? 'check'} className="size-7" />
              </span>
              <span aria-hidden className="text-4xl font-bold text-muted/30">
                {index + 1}
              </span>
            </div>
            <h3 className="mt-4 font-bold">{step.title}</h3>
            <p className="text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Establishments() {
  const filters = useFilters();
  const search = useSearch({ date: '', partySize: 1 });
  if (!filters.data?.establishments.length) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{t.home.places}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filters.data.establishments.map((place) => {
          const count = (search.data ?? []).filter(({ resource }) => resource.establishment.id === place.id).length;
          return (
            <li key={place.id}>
              <Link
                href={`/ressources?etablissement=${place.id}`}
                className="block h-full rounded-2xl border border-muted/15 bg-background p-6 shadow-card hover:shadow-lift"
              >
                <h3 className="text-lg font-bold">{place.name}</h3>
                {place.address && (
                  <p className="flex items-center gap-2 text-muted">
                    <Icon name="pin" className="size-4" />
                    {place.address}
                  </p>
                )}
                {search.data && (
                  <p className="mt-2 flex items-center gap-2 font-medium text-accent">
                    <Icon name="calendar" className="size-4" />
                    {resources(count)}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Faq() {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold">{t.home.faqTitle}</h2>
      <div className="space-y-2">
        {t.home.faq.map((entry) => (
          <details key={entry.question} className="rounded-2xl border border-muted/15 bg-background px-5 shadow-card">
            <summary className="flex min-h-14 cursor-pointer items-center font-medium">{entry.question}</summary>
            <p className="pb-4 text-muted">{entry.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

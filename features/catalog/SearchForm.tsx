'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Field } from '@/components/ui';
import { Combobox } from '@/components/ui/Combobox';
import { Icon } from '@/components/ui/Icon';
import { today } from '@/lib/format';
import { typeLabel } from './TypeBadge';
import { t } from '@/lib/i18n';
import { useFilters } from './hooks';

/** One pill split into segments; the fields stack on narrow screens. */
export function SearchForm({ defaults = {} }: { defaults?: Record<string, string> }) {
  const router = useRouter();
  const filters = useFilters();
  // On a phone the fields would push the results off the screen: they open on demand.
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        className="flex min-h-14 w-full items-center gap-3 rounded-full border border-muted/25 bg-background px-5 text-left font-medium text-text shadow-lift md:hidden"
        onClick={() => setExpanded((value) => !value)}
      >
        <Icon name="search" />
        {expanded ? t.search.collapse : t.search.expand}
      </button>
      <form
        className={`${expanded ? 'max-md:mt-3' : 'max-md:hidden'} mx-auto grid max-w-4xl items-center rounded-3xl border border-muted/25 bg-background p-2 text-text shadow-lift md:grid-cols-[1.3fr_1fr_1.1fr_1fr_auto] md:rounded-full [&>div]:space-y-0 [&>div]:px-5 [&>div]:py-1 md:[&>div+div]:border-l md:[&>div+div]:border-muted/25 [&_input]:border-0 [&_input]:bg-transparent [&_input]:-mx-2 [&_input]:px-2 [&_input:focus-visible]:outline-offset-[-3px] [&_label]:mb-1 [&_label]:text-xs [&_label]:font-bold`}
        onSubmit={(event) => {
          event.preventDefault();
          const params = new URLSearchParams();
          new FormData(event.currentTarget).forEach((value, key) => {
            if (typeof value === 'string' && value !== '') params.set(key, value);
          });
          router.push(`/ressources?${params.toString()}`);
        }}
      >
        {/* The key applies the criteria of the address when they change. */}
        <Combobox
          key={`e${defaults.etablissement ?? ''}`}
          label={t.search.establishment}
          name="etablissement"
          defaultValue={defaults.etablissement}
          options={[
            { value: '', label: t.placeholders.allPlaces },
            ...(filters.data?.establishments.map((e) => ({ value: String(e.id), label: e.name })) ?? []),
          ]}
        />
        <Combobox
          key={`t${defaults.type ?? ''}`}
          label={t.search.type}
          name="type"
          defaultValue={defaults.type}
          options={[
            { value: '', label: t.placeholders.allTypes },
            ...(filters.data?.types.map((type) => ({ value: type, label: typeLabel(type) })) ?? []),
          ]}
        />
        <Field label={t.search.date} name="date" type="date" min={today()} defaultValue={defaults.date} />
        <Field
          label={t.search.partySize}
          name="personnes"
          type="number"
          placeholder={t.placeholders.partySize}
          min={1}
          defaultValue={defaults.personnes ?? '1'}
        />
        <Button type="submit" aria-label={t.search.submit} className="h-12 w-full rounded-full! md:w-12 md:px-0">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </Button>
      </form>
    </>
  );
}

'use client';

import { useRouter } from 'next/navigation';
import { Button, Field, Select } from '@/components/ui';
import { today } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useFilters } from './hooks';

/** One pill split into segments; the fields stack on narrow screens. */
export function SearchForm({ defaults = {} }: { defaults?: Record<string, string> }) {
  const router = useRouter();
  const filters = useFilters();

  return (
    <form
      className="mx-auto grid max-w-4xl items-center rounded-3xl border border-muted/25 bg-background p-2 shadow-lg md:grid-cols-[1.3fr_1fr_1.1fr_1fr_auto] md:rounded-full [&>div]:space-y-0 [&>div]:px-5 [&>div]:py-1 md:[&>div+div]:border-l md:[&>div+div]:border-muted/25 [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-0 [&_label]:text-xs [&_label]:font-bold [&_select]:border-0 [&_select]:bg-background [&_select]:px-0"
      onSubmit={(event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        new FormData(event.currentTarget).forEach((value, key) => {
          if (typeof value === 'string' && value !== '') params.set(key, value);
        });
        router.push(`/ressources?${params.toString()}`);
      }}
    >
      {/* The key makes the selected values apply once the lists are loaded. */}
      <Select
        key={`e${filters.data ? 1 : 0}`}
        label={t.search.establishment}
        name="etablissement"
        defaultValue={defaults.etablissement}
      >
        <option value="">{t.search.all}</option>
        {filters.data?.establishments.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </Select>
      <Select key={`t${filters.data ? 1 : 0}`} label={t.search.type} name="type" defaultValue={defaults.type}>
        <option value="">{t.search.all}</option>
        {filters.data?.types.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </Select>
      <Field label={t.search.date} name="date" type="date" min={today()} defaultValue={defaults.date} />
      <Field
        label={t.search.partySize}
        name="personnes"
        type="number"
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
  );
}

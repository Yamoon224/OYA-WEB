'use client';

import { useRouter } from 'next/navigation';
import { Button, Field, Select } from '@/components/ui';
import { today } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useFilters } from './hooks';

export function SearchForm({ defaults = {} }: { defaults?: Record<string, string> }) {
  const router = useRouter();
  const filters = useFilters();

  return (
    <form
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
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
      <Button type="submit">{t.search.submit}</Button>
    </form>
  );
}

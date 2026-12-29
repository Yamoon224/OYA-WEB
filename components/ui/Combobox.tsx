'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import { t } from '@/lib/i18n';

export interface Option {
  value: string;
  label: string;
}

/** Accents and case do not matter when searching. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** A list that can be searched by typing (ARIA combobox). Its value is submitted under `name`. */
export function Combobox({
  label,
  name,
  options,
  defaultValue = '',
}: {
  label: string;
  name: string;
  options: Option[];
  defaultValue?: string;
}) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.find((option) => option.value === value) ?? options[0];
  const found = options.filter((option) => plain(option.label).includes(plain(query)));

  const show = () => {
    setQuery('');
    setActive(Math.max(0, options.indexOf(selected as Option)));
    setOpen(true);
  };
  const pick = (option: Option) => {
    setValue(option.value);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return show();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + found.length) % Math.max(1, found.length));
    }
    // Enter picks the highlighted entry instead of submitting the form.
    if (event.key === 'Enter' && open) {
      event.preventDefault();
      if (found[active]) pick(found[active]);
    }
    if (event.key === 'Escape') setOpen(false);
  };

  return (
    <div className="relative space-y-1">
      <label htmlFor={id} className="block font-medium">
        {label}
      </label>
      <input type="hidden" name={name} value={value} />
      <div className="flex items-center gap-1">
        <input
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={open && found[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          className="min-h-12 w-full min-w-0 cursor-pointer text-ellipsis rounded-xl border border-muted/50 bg-background px-4 py-2 placeholder:text-muted"
          value={open ? query : (selected?.label ?? '')}
          placeholder={t.placeholders.search}
          onFocus={show}
          onClick={() => !open && show()}
          onBlur={() => setOpen(false)}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      <ul
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        hidden={!open}
        className="absolute top-full right-0 left-0 z-30 mt-2 max-h-64 min-w-56 overflow-auto rounded-2xl border border-muted/25 bg-background p-1 text-left text-text shadow-lift"
      >
        {found.map((option, index) => (
          <li
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={option.value === value}
            className={`flex min-h-11 cursor-pointer items-center rounded-xl px-3 ${index === active ? 'bg-accent/10 text-accent' : ''} ${
              option.value === value ? 'font-bold' : ''
            }`}
            // Keeps the focus in the field, so that the list does not close before the click.
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActive(index)}
            onClick={() => pick(option)}
          >
            {option.label}
          </li>
        ))}
        {found.length === 0 && (
          <li role="presentation" className="px-3 py-3 text-muted">
            {t.placeholders.noResult}
          </li>
        )}
      </ul>
    </div>
  );
}

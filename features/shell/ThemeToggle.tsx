'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/lib/i18n';

export function ThemeToggle({ initialDark, className }: { initialDark: boolean; className: string }) {
  const [dark, setDark] = useState(initialDark);

  const toggle = () => {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    // Read by the server, so that the next page is painted with the right colours at once.
    document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
    setDark(!dark);
  };

  return (
    <button
      type="button"
      aria-label={t.theme.dark}
      aria-pressed={dark}
      title={t.theme.dark}
      className={className}
      onClick={toggle}
    >
      <Icon name={dark ? 'sun' : 'moon'} />
    </button>
  );
}

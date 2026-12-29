import { useId } from 'react';
import { t } from '@/lib/i18n';

/** The mark (a calendar page with its day ticked, as in app/icon.svg) and the name. */
export function Logo() {
  // The logo appears in the header and in the footer: each needs its own gradient.
  const gradient = useId();

  return (
    <span className="inline-flex items-center gap-2">
      <svg aria-hidden viewBox="0 0 48 48" className="size-10 shrink-0">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c4154f" />
            <stop offset="1" stopColor="#4338ca" />
          </linearGradient>
        </defs>
        <rect width="48" height="48" rx="13" fill={`url(#${gradient})`} />
        <rect x="10" y="13" width="28" height="25" rx="5" fill="#fff" />
        <path d="M17 9v8M31 9v8" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <path d="M10 21h28" stroke="#c4154f" strokeWidth="2.5" />
        <path
          d="M17 29l5 5 9-9"
          fill="none"
          stroke="#c4154f"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-2xl font-bold tracking-wide text-accent">{t.app.brand}</span>{' '}
        <span className="text-xs font-medium tracking-[0.2em] uppercase">{t.app.product}</span>
      </span>
    </span>
  );
}

import { fill, t } from '@/lib/i18n';

/** First, last and the neighbours of the current page; null marks a gap. */
export function pageList(page: number, pages: number): (number | null)[] {
  const kept = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  );
  return kept.flatMap((n, i) => (i > 0 && n - (kept[i - 1] ?? n) > 1 ? [null, n] : [n]));
}

export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;

  const button =
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-muted/30 px-3 shadow-card hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50 aria-[current=page]:border-accent aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-on-accent';

  return (
    <nav aria-label={t.pagination.label} className="flex flex-col items-center gap-2">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          <button
            type="button"
            className={button}
            disabled={page <= 1}
            aria-label={t.pagination.previous}
            onClick={() => onChange(page - 1)}
          >
            ‹
          </button>
        </li>
        {pageList(page, pages).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span className="px-1 text-muted">…</span>
            ) : (
              <button
                type="button"
                className={button}
                aria-current={n === page ? 'page' : undefined}
                aria-label={fill(t.pagination.page, { page: n })}
                onClick={() => onChange(n)}
              >
                {n}
              </button>
            )}
          </li>
        ))}
        <li>
          <button
            type="button"
            className={button}
            disabled={page >= pages}
            aria-label={t.pagination.next}
            onClick={() => onChange(page + 1)}
          >
            ›
          </button>
        </li>
      </ul>
      <p className="text-sm text-muted" aria-live="polite">
        {fill(t.pagination.position, { page, pages })}
      </p>
    </nav>
  );
}

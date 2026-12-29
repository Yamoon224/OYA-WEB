import Link from 'next/link';
import type { LegalDocument } from '@/lib/i18n/legal';
import { t } from '@/lib/i18n';

const pages = [
  { href: '/mentions-legales', label: t.legal.notice },
  { href: '/cgu', label: t.legal.terms },
  { href: '/confidentialite', label: t.legal.privacyPolicy },
  { href: '/cookies', label: t.legal.cookies },
];

const underline = 'underline decoration-accent decoration-2 underline-offset-8';

/** What the publisher still has to fill in stands out. */
function Text({ children }: { children: string }) {
  return children.split(/(\[[^\]]*\])/).map((part, index) =>
    part.startsWith('[') ? (
      <mark key={index} className="rounded bg-highlight/15 px-1 font-medium text-highlight">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function LegalPage({ document, path }: { document: LegalDocument; path: string }) {
  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[18rem_1fr]">
      <aside className="space-y-4 rounded-2xl border border-muted/15 bg-background p-5 shadow-card lg:sticky lg:top-4">
        <nav aria-label={t.footer.legal}>
          <ul>
            {pages.map((page) => (
              <li key={page.href}>
                <Link
                  href={page.href}
                  aria-current={page.href === path ? 'page' : undefined}
                  className="flex min-h-11 items-center rounded-xl px-3 hover:bg-surface aria-[current=page]:bg-accent/10 aria-[current=page]:font-bold aria-[current=page]:text-accent"
                >
                  {page.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.legal.contents} className="hidden border-t border-muted/20 pt-4 lg:block">
          <p className="px-3 font-bold">{t.legal.contents}</p>
          <ol>
            {document.sections.map((section, index) => (
              <li key={section.title}>
                <a href={`#section-${index + 1}`} className="flex min-h-11 items-center px-3 text-sm hover:underline">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>
      <article className="space-y-8 rounded-3xl border border-muted/15 bg-background p-6 shadow-card sm:p-10">
        <header className="space-y-3">
          <h1 className={`text-3xl font-bold leading-relaxed ${underline}`}>{document.title}</h1>
          <p className="text-sm text-muted">
            {t.legal.updated} {document.updated}
          </p>
          <p className="max-w-prose">{document.intro}</p>
        </header>
        {document.sections.map((section, index) => (
          <section key={section.title} id={`section-${index + 1}`} className="scroll-mt-4 space-y-3">
            <h2 className={`text-xl font-bold leading-relaxed ${underline}`}>{section.title}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="max-w-prose">
                <Text>{paragraph}</Text>
              </p>
            ))}
            {section.items && (
              <ul className="max-w-prose list-disc space-y-2 pl-6 marker:text-accent">
                {section.items.map((item) => (
                  <li key={item}>
                    <Text>{item}</Text>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </div>
  );
}

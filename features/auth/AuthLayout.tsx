import type { ReactNode } from 'react';
import { t } from '@/lib/i18n';
import { FullPageForm } from './AuthLink';

/** The sign-in pages: a picture and the reasons to have an account, beside the form. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-muted/15 bg-background shadow-lift lg:grid-cols-2">
      <div className="relative isolate flex min-h-44 flex-col justify-end">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/auth.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="space-y-4 bg-linear-to-t from-black/90 via-black/65 to-transparent p-6 pt-16 text-white sm:p-10">
          <p className="text-2xl font-bold">{t.auth.pitch}</p>
          <ul className="hidden space-y-3 lg:block">
            {t.home.highlights.map((item) => (
              <li key={item.title} className="flex gap-3">
                <span aria-hidden className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20">
                  ✓
                </span>
                <span>
                  <span className="block font-bold">{item.title}</span>
                  <span className="block text-sm">{item.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="space-y-6 p-6 sm:p-10">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="mt-1 text-muted">{subtitle}</p>
        </div>
        <FullPageForm>{children}</FullPageForm>
      </div>
    </div>
  );
}

'use client';

import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';
import { PaymentMethods } from '@/components/brand/PaymentMethods';
import { t } from '@/lib/i18n';

const shortcuts = [
  { href: '/', label: t.nav.home },
  { href: '/ressources', label: t.nav.search },
  { href: '/ressources?type=room', label: t.footer.rooms },
  { href: '/ressources?type=office', label: t.footer.offices },
  { href: '/ressources?type=studio', label: t.footer.studios },
  { href: '/ressources?type=apartment', label: t.footer.apartments },
  { href: '/mes-reservations', label: t.nav.bookings },
];

const legal = [
  { href: '/mentions-legales', label: t.legal.notice },
  { href: '/cgu', label: t.legal.terms },
  { href: '/confidentialite', label: t.legal.privacyPolicy },
  { href: '/cookies', label: t.legal.cookies },
];

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-2 font-bold">{title}</h2>
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 rounded-t-[2.5rem] border-t-4 border-accent bg-surface bg-linear-to-t from-accent/25 via-info/15 to-transparent px-4 pt-12 pb-6 shadow-footer sm:px-8">
      <div className="mx-auto max-w-7xl space-y-10">
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
          <div className="col-span-2 space-y-3 sm:col-span-1">
            <Logo />
            <p className="max-w-xs">{t.footer.tagline}</p>
          </div>
          <Column title={t.footer.shortcuts} links={shortcuts} />
          <Column title={t.footer.legal} links={legal} />
          <div className="col-span-2 space-y-3 sm:col-span-1">
            <h2 className="font-bold">{t.footer.payments}</h2>
            <p className="text-sm">{t.footer.onSite}</p>
            <PaymentMethods />
          </div>
        </div>
        <p className="border-t border-muted/30 pt-4 text-sm">
          © {new Date().getFullYear()} {t.app.name}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}

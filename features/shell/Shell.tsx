'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Loading, Notice } from '@/components/ui';
import { t } from '@/lib/i18n';
import { useLogout, useUser } from '@/features/auth/hooks';

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 15_000, retry: 1 } } }));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function subscribeOnline(notify: () => void) {
  window.addEventListener('online', notify);
  window.addEventListener('offline', notify);
  return () => {
    window.removeEventListener('online', notify);
    window.removeEventListener('offline', notify);
  };
}

export function Shell({ children }: { children: ReactNode }) {
  const user = useUser();
  const logout = useLogout();
  const router = useRouter();
  const path = usePathname();
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const link = 'inline-flex min-h-11 items-center px-2 hover:underline';
  const pill = 'inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium hover:bg-surface';
  const tab = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={path === href ? 'page' : undefined}
      className="inline-flex min-h-11 items-center border-b-2 border-transparent px-1 font-medium text-muted hover:text-text aria-[current=page]:border-text aria-[current=page]:text-text"
    >
      {label}
    </Link>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        {t.app.skipToContent}
      </a>
      <header className="border-b border-muted/20">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 py-3 sm:px-8">
          <Link href="/" className="mr-auto inline-flex min-h-11 items-center text-2xl font-bold text-accent">
            {t.app.name}
          </Link>
          {/* On narrow screens the tabs take their own line, under the name and the account. */}
          <div className="order-last flex w-full justify-center gap-6 md:order-none md:mr-auto md:w-auto">
            {tab('/', t.nav.home)}
            {tab('/ressources', t.nav.search)}
            {user.data && tab('/mes-reservations', t.nav.bookings)}
          </div>
          {user.data ? (
            <div className="flex items-center gap-1">
              <Link href="/profil" className={pill}>
                {t.nav.profile}
              </Link>
              <button
                type="button"
                className={pill}
                onClick={() => logout.mutate(undefined, { onSuccess: () => router.push('/') })}
              >
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <Link href="/connexion" className={`${pill} border border-muted/30 shadow-sm`}>
              {t.nav.login}
            </Link>
          )}
        </nav>
      </header>
      {!online && <Notice tone="error">{t.common.offline}</Notice>}
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">
        {children}
      </main>
      <footer className="mt-12 border-t border-muted/20 bg-surface px-4 py-4 text-sm text-muted">
        <div className="mx-auto flex max-w-7xl gap-4 sm:px-4">
          <Link href="/mentions-legales" className={link}>
            {t.legal.notice}
          </Link>
          <Link href="/confidentialite" className={link}>
            {t.legal.privacy}
          </Link>
        </div>
      </footer>
    </div>
  );
}

/** Only a convenience: the API checks the rights on every request. */
export function SignedIn({ children, path }: { children: ReactNode; path: string }) {
  const user = useUser();
  const router = useRouter();

  useEffect(() => {
    if (user.data === null) router.replace(`/connexion?retour=${encodeURIComponent(path)}`);
  }, [user.data, router, path]);

  return user.data ? children : <Loading />;
}

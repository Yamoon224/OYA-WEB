'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const link = 'inline-flex min-h-11 items-center px-2 hover:underline';

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        {t.app.skipToContent}
      </a>
      <header className="border-b border-muted/30">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 py-2">
          <Link href="/" className="mr-auto text-lg font-bold">
            {t.app.name}
          </Link>
          <Link href="/ressources" className={link}>
            {t.nav.search}
          </Link>
          {user.data ? (
            <>
              <Link href="/mes-reservations" className={link}>
                {t.nav.bookings}
              </Link>
              <Link href="/profil" className={link}>
                {t.nav.profile}
              </Link>
              <button
                type="button"
                className={link}
                onClick={() => logout.mutate(undefined, { onSuccess: () => router.push('/') })}
              >
                {t.nav.logout}
              </button>
            </>
          ) : (
            <Link href="/connexion" className={link}>
              {t.nav.login}
            </Link>
          )}
        </nav>
      </header>
      {!online && <Notice tone="error">{t.common.offline}</Notice>}
      <main id="content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="border-t border-muted/30 px-4 py-3 text-sm text-muted">
        <div className="mx-auto flex max-w-6xl gap-4">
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

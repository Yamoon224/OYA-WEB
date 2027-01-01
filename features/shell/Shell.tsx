'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Loading, Notice } from '@/components/ui';
import { t } from '@/lib/i18n';
import { Logo } from '@/components/brand/Logo';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Footer } from './Footer';
import { ThemeToggle } from './ThemeToggle';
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

function subscribeScroll(notify: () => void) {
  window.addEventListener('scroll', notify, { passive: true });
  return () => window.removeEventListener('scroll', notify);
}

export function Shell({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  const user = useUser();
  const logout = useLogout();
  const router = useRouter();
  const path = usePathname();
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > 8,
    () => false,
  );
  const pill = 'inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-medium hover:bg-surface sm:px-4';
  const tab = (href: string, label: string, icon: IconName) => (
    <Link
      href={href}
      aria-current={path === href ? 'page' : undefined}
      className="inline-flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 border-transparent px-1 text-xs font-medium whitespace-nowrap text-muted hover:text-text aria-[current=page]:text-accent md:min-h-11 md:flex-none md:flex-row md:gap-2 md:border-b-2 md:text-base md:aria-[current=page]:border-text md:aria-[current=page]:text-text"
    >
      <Icon name={icon} />
      {label}
    </Link>
  );

  return (
    <div className="flex min-h-screen flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">
        {t.app.skipToContent}
      </a>
      {/* Once the page scrolls, the bar floats at the width of the sections. Its height never changes. */}
      <header
        className={`sticky top-0 z-30 border-b py-1 ${
          scrolled
            ? 'border-muted/20 bg-background shadow-card md:border-transparent md:bg-transparent md:px-8 md:shadow-none'
            : 'border-muted/20 bg-background shadow-card'
        }`}
      >
        <nav
          className={`mx-auto flex flex-wrap items-center gap-x-4 px-4 py-2 ${
            scrolled ? 'max-w-7xl md:max-w-[76rem] md:rounded-2xl md:bg-background md:shadow-card' : 'max-w-7xl sm:px-8'
          }`}
        >
          <Link href="/" className="mr-auto inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          {/* On a phone these tabs sit at the bottom of the screen, within reach of the thumb. */}
          <div className="fixed inset-x-0 bottom-0 flex justify-around border-t border-muted/20 bg-background pb-[env(safe-area-inset-bottom)] md:static md:mr-auto md:justify-center md:gap-6 md:border-0 md:bg-transparent md:pb-0">
            {tab('/', t.nav.home, 'home')}
            {tab('/ressources', t.nav.search, 'search')}
            {tab('/transport', t.nav.taxi, 'taxi')}
            {user.data && tab('/mes-reservations', t.nav.bookings, 'calendar')}
            {user.data && tab('/mes-favoris', t.favorites.tab, 'heart')}
          </div>
          <ThemeToggle
            initialDark={dark}
            className="mr-2 inline-flex size-11 items-center justify-center rounded-full border border-muted/30 shadow-card hover:bg-surface aria-pressed:bg-primary aria-pressed:text-on-primary"
          />
          {user.data ? (
            <div className="flex items-center gap-1">
              <Link href="/profil" className={pill}>
                <Icon name="user" />
                <span className="sr-only sm:not-sr-only">{t.nav.profile}</span>
              </Link>
              <button
                type="button"
                className={pill}
                onClick={() => logout.mutate(undefined, { onSuccess: () => router.push('/') })}
              >
                <Icon name="logout" />
                <span className="sr-only sm:not-sr-only">{t.nav.logout}</span>
              </button>
            </div>
          ) : (
            <Link href="/connexion" className={`${pill} border border-muted/30 shadow-sm`}>
              <Icon name="login" />
              <span className="sr-only sm:not-sr-only">{t.nav.login}</span>
            </Link>
          )}
        </nav>
      </header>
      {!online && <Notice tone="error">{t.common.offline}</Notice>}
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8">
        {children}
      </main>
      <Footer />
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

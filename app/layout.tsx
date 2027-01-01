import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import type { ReactNode } from 'react';
import { Providers, Shell } from '@/features/shell/Shell';
import { t } from '@/lib/i18n';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/500.css';
import '@fontsource/fira-sans/700.css';
import './globals.css';

const description =
  'Réservez en ligne salles, bureaux, studios et appartements : choisissez une date et un créneau, puis réglez sur place.';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: t.app.name, template: `%s | ${t.app.name}` },
  description,
  applicationName: t.app.name,
  keywords: ['réservation en ligne', 'salle de réunion', 'bureau', 'studio photo', 'appartement', 'location'],
  openGraph: { type: 'website', locale: 'fr_FR', siteName: t.app.name, title: t.app.name, description },
  twitter: { card: 'summary_large_image', title: t.app.name, description },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default async function RootLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  // Reading the headers renders pages on demand, which the CSP nonce requires.
  await headers();
  const dark = (await cookies()).get('theme')?.value === 'dark';

  return (
    <html lang="fr" data-theme={dark ? 'dark' : 'light'}>
      <body>
        <Providers>
          <Shell dark={dark}>{children}</Shell>
          {modal}
        </Providers>
      </body>
    </html>
  );
}

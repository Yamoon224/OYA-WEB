import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import { Providers, Shell } from '@/features/shell/Shell';
import { t } from '@/lib/i18n';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/500.css';
import '@fontsource/fira-sans/700.css';
import './globals.css';

export const metadata: Metadata = {
  title: { default: t.app.name, template: `%s | ${t.app.name}` },
  description: t.home.title,
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Reading the headers renders pages on demand, which the CSP nonce requires.
  await headers();

  return (
    <html lang="fr">
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}

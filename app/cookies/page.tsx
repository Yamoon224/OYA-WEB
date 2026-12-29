import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';
import { cookies } from '@/lib/i18n/legal';

export const metadata: Metadata = { title: cookies.title };

export default function Page() {
  return <LegalPage document={cookies} path="/cookies" />;
}

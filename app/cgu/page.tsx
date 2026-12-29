import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';
import { terms } from '@/lib/i18n/legal';

export const metadata: Metadata = { title: terms.title };

export default function Page() {
  return <LegalPage document={terms} path="/cgu" />;
}

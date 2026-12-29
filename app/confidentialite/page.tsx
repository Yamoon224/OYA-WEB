import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';
import { privacy } from '@/lib/i18n/legal';

export const metadata: Metadata = { title: privacy.title };

export default function Page() {
  return <LegalPage document={privacy} path="/confidentialite" />;
}

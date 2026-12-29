import type { Metadata } from 'next';
import { LegalPage } from '@/features/legal/LegalPage';
import { notice } from '@/lib/i18n/legal';

export const metadata: Metadata = { title: notice.title };

export default function Page() {
  return <LegalPage document={notice} path="/mentions-legales" />;
}

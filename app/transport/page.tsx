import type { Metadata } from 'next';
import { Transport } from '@/features/transport/Transport';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.transport.title, description: t.transport.intro };

export default function Page() {
  return <Transport />;
}

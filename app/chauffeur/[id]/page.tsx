import type { Metadata } from 'next';
import { Driver } from '@/features/transport/Driver';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.driver.title, robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return <Driver id={id} />;
}

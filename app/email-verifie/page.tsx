import Link from 'next/link';
import { Notice } from '@/components/ui';
import { t } from '@/lib/i18n';

export default async function Page({ searchParams }: { searchParams: Promise<{ ok?: string }> }) {
  const ok = (await searchParams).ok === '1';

  return (
    <div className="mx-auto max-w-md space-y-4">
      <Notice tone={ok ? 'success' : 'error'}>{ok ? t.auth.verified : t.auth.notVerified}</Notice>
      <Link className="underline" href="/reserver">
        {t.common.continue}
      </Link>
    </div>
  );
}

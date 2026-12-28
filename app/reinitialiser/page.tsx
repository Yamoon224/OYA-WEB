import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { ResetPasswordForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.reset };

export default function Page() {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">{t.auth.reset}</h1>
      <Suspense fallback={<Loading />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}

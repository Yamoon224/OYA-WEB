import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { RegisterForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.register };

export default function Page() {
  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">{t.auth.register}</h1>
      <Suspense fallback={<Loading />}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}

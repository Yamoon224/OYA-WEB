import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { RegisterForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.register };

export default function Page() {
  return (
    <AuthLayout title={t.auth.register} subtitle={t.auth.subtitles.register}>
      <Suspense fallback={<Loading />}>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}

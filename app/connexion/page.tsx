import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { LoginForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.login };

export default function Page() {
  return (
    <AuthLayout title={t.auth.login} subtitle={t.auth.subtitles.login}>
      <Suspense fallback={<Loading />}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}

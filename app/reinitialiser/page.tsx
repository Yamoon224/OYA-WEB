import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ResetPasswordForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.reset };

export default function Page() {
  return (
    <AuthLayout title={t.auth.reset} subtitle={t.auth.subtitles.reset}>
      <Suspense fallback={<Loading />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}

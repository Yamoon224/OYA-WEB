import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Loading } from '@/components/ui';
import { AuthLayout } from '@/features/auth/AuthLayout';
import { ForgotPasswordForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: t.auth.forgot };

export default function Page() {
  return (
    <AuthLayout title={t.auth.forgot} subtitle={t.auth.subtitles.forgot}>
      <Suspense fallback={<Loading />}>
        <ForgotPasswordForm />
      </Suspense>
    </AuthLayout>
  );
}

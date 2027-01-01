import { AuthSheet } from '@/features/auth/AuthSheet';
import { ForgotPasswordForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <AuthSheet title={t.auth.forgot} subtitle={t.auth.subtitles.forgot}>
      <ForgotPasswordForm />
    </AuthSheet>
  );
}

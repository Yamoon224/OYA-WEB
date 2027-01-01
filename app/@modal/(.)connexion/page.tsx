import { AuthSheet } from '@/features/auth/AuthSheet';
import { LoginForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <AuthSheet title={t.auth.login} subtitle={t.auth.subtitles.login}>
      <LoginForm />
    </AuthSheet>
  );
}

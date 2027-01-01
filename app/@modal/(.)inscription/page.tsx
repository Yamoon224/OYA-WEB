import { AuthSheet } from '@/features/auth/AuthSheet';
import { RegisterForm } from '@/features/auth/forms';
import { t } from '@/lib/i18n';

export default function Page() {
  return (
    <AuthSheet title={t.auth.register} subtitle={t.auth.subtitles.register}>
      <RegisterForm />
    </AuthSheet>
  );
}

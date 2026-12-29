'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Field, Notice } from '@/components/ui';
import { Icon } from '@/components/ui/Icon';
import { t } from '@/lib/i18n';
import { safeReturnPath, useForgotPassword, useLogin, useRegister, useResetPassword } from './hooks';

const email = z.email(t.auth.invalidEmail);
const newPassword = z.string().min(12, t.auth.shortPassword);
const required = z.string().min(1, t.common.required);

const loginSchema = z.object({ email, password: required });

export function LoginForm() {
  const router = useRouter();
  const back = useSearchParams().get('retour');
  const login = useLogin();
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit((values) =>
        login.mutate(values, { onSuccess: () => router.push(safeReturnPath(back)) }),
      )}
    >
      {login.error && <Notice tone="error">{login.error.message}</Notice>}
      <Field
        label={t.auth.email}
        type="email"
        placeholder={t.placeholders.email}
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register('email')}
      />
      <Field
        label={t.auth.password}
        type="password"
        autoComplete="current-password"
        placeholder={t.placeholders.password}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <Button type="submit" className="w-full" disabled={login.isPending}>
        <Icon name="login" />
        {t.auth.login}
      </Button>
      <p>
        <Link className="font-bold text-accent" href="/mot-de-passe-oublie">
          {t.auth.forgot}
        </Link>
      </p>
      <p>
        {t.auth.noAccount}{' '}
        <Link
          className="font-bold text-accent"
          href={back ? `/inscription?retour=${encodeURIComponent(back)}` : '/inscription'}
        >
          {t.auth.register}
        </Link>
      </p>
    </form>
  );
}

const registerSchema = z.object({
  name: required,
  email,
  phone: z.string(),
  password: newPassword,
  marketing_consent: z.boolean(),
});

export function RegisterForm() {
  const router = useRouter();
  const back = useSearchParams().get('retour');
  const register = useRegister();
  const form = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', marketing_consent: false },
  });
  const errors = form.formState.errors;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit((values) =>
        register.mutate(values, { onSuccess: () => router.push(safeReturnPath(back)) }),
      )}
    >
      {register.error && <Notice tone="error">{register.error.message}</Notice>}
      <Field
        label={t.auth.name}
        autoComplete="name"
        placeholder={t.placeholders.name}
        error={errors.name?.message}
        {...form.register('name')}
      />
      <Field
        label={t.auth.email}
        type="email"
        placeholder={t.placeholders.email}
        autoComplete="email"
        error={errors.email?.message}
        {...form.register('email')}
      />
      <Field
        label={`${t.auth.phone} (${t.common.optional})`}
        type="tel"
        placeholder={t.placeholders.phone}
        autoComplete="tel"
        {...form.register('phone')}
      />
      <Field
        label={t.auth.password}
        type="password"
        autoComplete="new-password"
        placeholder={t.placeholders.newPassword}
        hint={t.auth.passwordHint}
        error={errors.password?.message}
        {...form.register('password')}
      />
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" className="size-5" {...form.register('marketing_consent')} />
        {t.auth.consent}
      </label>
      <Button type="submit" className="w-full" disabled={register.isPending}>
        <Icon name="userPlus" />
        {t.auth.register}
      </Button>
      <p>
        {t.auth.hasAccount}{' '}
        <Link
          className="font-bold text-accent"
          href={back ? `/connexion?retour=${encodeURIComponent(back)}` : '/connexion'}
        >
          {t.auth.login}
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const form = useForm({ resolver: zodResolver(z.object({ email })), defaultValues: { email: '' } });

  if (forgot.isSuccess) return <Notice tone="success">{t.auth.linkSent}</Notice>;

  return (
    <form noValidate className="space-y-4" onSubmit={form.handleSubmit((values) => forgot.mutate(values.email))}>
      {forgot.error && <Notice tone="error">{forgot.error.message}</Notice>}
      <Field
        label={t.auth.email}
        type="email"
        placeholder={t.placeholders.email}
        autoComplete="email"
        error={form.formState.errors.email?.message}
        {...form.register('email')}
      />
      <Button type="submit" className="w-full" disabled={forgot.isPending}>
        {t.auth.sendLink}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const params = useSearchParams();
  const reset = useResetPassword();
  const form = useForm({ resolver: zodResolver(z.object({ password: newPassword })), defaultValues: { password: '' } });

  if (reset.isSuccess) {
    return (
      <Notice tone="success">
        {t.auth.resetDone}{' '}
        <Link className="font-bold text-accent" href="/connexion">
          {t.auth.login}
        </Link>
      </Notice>
    );
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={form.handleSubmit(({ password }) =>
        reset.mutate({ password, email: params.get('email') ?? '', token: params.get('token') ?? '' }),
      )}
    >
      {reset.error && <Notice tone="error">{reset.error.message}</Notice>}
      <Field
        label={t.auth.newPassword}
        type="password"
        autoComplete="new-password"
        placeholder={t.placeholders.newPassword}
        hint={t.auth.passwordHint}
        error={form.formState.errors.password?.message}
        {...form.register('password')}
      />
      <Button type="submit" className="w-full" disabled={reset.isPending}>
        {t.auth.reset}
      </Button>
    </form>
  );
}

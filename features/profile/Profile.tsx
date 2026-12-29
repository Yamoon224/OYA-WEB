'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button, Card, Failure, Field, Loading, Notice } from '@/components/ui';
import type { User } from '@/lib/api/types';
import { t } from '@/lib/i18n';
import { useUser } from '@/features/auth/hooks';
import { useChangePassword, useDeleteAccount, useExportData, useUpdateProfile } from './hooks';

export function Profile() {
  const user = useUser();

  if (user.isPending || !user.data) return user.error ? <Failure error={user.error} /> : <Loading />;

  return (
    <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
      <h1 className="text-2xl font-bold md:col-span-2">{t.profile.title}</h1>
      <Identity user={user.data} />
      <Password />
      <Data />
    </div>
  );
}

function Identity({ user }: { user: User }) {
  const update = useUpdateProfile();

  return (
    <Card className="flex flex-col">
      <form
        className="flex flex-1 flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          update.mutate({
            name: String(form.get('name')),
            phone: String(form.get('phone')) || null,
            marketing_consent: form.get('consent') === 'on',
          });
        }}
      >
        <p className="text-muted">{user.email}</p>
        <Field label={t.auth.name} name="name" placeholder={t.placeholders.name} required defaultValue={user.name} />
        <Field
          label={t.auth.phone}
          name="phone"
          type="tel"
          placeholder={t.placeholders.phone}
          defaultValue={user.phone ?? ''}
        />
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" name="consent" className="size-5" defaultChecked={user.marketing_consent} />
          {t.auth.consent}
        </label>
        {update.isSuccess && <Notice tone="success">{t.profile.saved}</Notice>}
        {update.error && <Notice tone="error">{update.error.message}</Notice>}
        <Button type="submit" className="mt-auto self-start" disabled={update.isPending}>
          {t.common.save}
        </Button>
      </form>
    </Card>
  );
}

function Password() {
  const change = useChangePassword();

  return (
    <Card className="flex flex-col">
      <form
        className="flex flex-1 flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const element = event.currentTarget;
          const form = new FormData(element);
          change.mutate(
            { current_password: String(form.get('current')), password: String(form.get('next')) },
            { onSuccess: () => element.reset() },
          );
        }}
      >
        <h2 className="font-bold">{t.profile.security}</h2>
        <Field
          label={t.auth.currentPassword}
          name="current"
          type="password"
          autoComplete="current-password"
          placeholder={t.placeholders.password}
          required
        />
        <Field
          label={t.auth.newPassword}
          name="next"
          type="password"
          autoComplete="new-password"
          placeholder={t.placeholders.newPassword}
          minLength={12}
          hint={t.auth.passwordHint}
          required
        />
        {change.isSuccess && <Notice tone="success">{t.profile.saved}</Notice>}
        {change.error && <Notice tone="error">{change.error.message}</Notice>}
        <Button type="submit" className="mt-auto self-start" disabled={change.isPending}>
          {t.common.save}
        </Button>
      </form>
    </Card>
  );
}

function Data() {
  const router = useRouter();
  const exportData = useExportData();
  const remove = useDeleteAccount();
  const [confirming, setConfirming] = useState(false);

  return (
    <Card className="space-y-3 md:col-span-2">
      <h2 className="font-bold">{t.profile.data}</h2>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        <Button variant="secondary" onClick={() => exportData.mutate()} disabled={exportData.isPending}>
          {t.profile.export}
        </Button>
        {confirming ? (
          <form
            className="w-full space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              const password = String(new FormData(event.currentTarget).get('password'));
              remove.mutate(password, { onSuccess: () => router.push('/') });
            }}
          >
            <Notice tone="error">{t.profile.deleteWarning}</Notice>
            <Field
              label={t.auth.password}
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder={t.placeholders.password}
              required
            />
            {remove.error && <Notice tone="error">{remove.error.message}</Notice>}
            <div className="flex gap-2">
              <Button type="submit" variant="danger" disabled={remove.isPending}>
                {t.profile.delete}
              </Button>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                {t.common.cancel}
              </Button>
            </div>
          </form>
        ) : (
          <Button variant="danger" onClick={() => setConfirming(true)}>
            {t.profile.delete}
          </Button>
        )}
      </div>
    </Card>
  );
}

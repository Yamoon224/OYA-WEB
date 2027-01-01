'use client';

import { useState } from 'react';
import { Button, Card, Field } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { t } from '@/lib/i18n';
import type { Contact } from './hooks';

/** Contact details of someone who books without an account. */
export function GuestForm({
  pending,
  disabled,
  error,
  onSubmit,
}: {
  pending: boolean;
  disabled: boolean;
  error: Error | null;
  onSubmit: (contact: Contact) => void;
}) {
  const [contact, setContact] = useState<Contact>({ name: '', email: '', phone: '' });
  const fields = error instanceof ApiError ? error.fields : {};
  const set = (key: keyof Contact) => (event: { target: { value: string } }) =>
    setContact((current) => ({ ...current, [key]: event.target.value }));

  return (
    <Card>
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(contact);
        }}
      >
        <h2 className="text-lg font-bold">{t.booking.guestTitle}</h2>
        <p className="text-sm text-muted">{t.booking.guestHint}</p>
        <Field
          label={t.auth.name}
          placeholder={t.booking.namePlaceholder}
          autoComplete="name"
          required
          maxLength={80}
          value={contact.name}
          onChange={set('name')}
          error={fields.customer_name?.[0]}
        />
        <Field
          label={t.auth.email}
          placeholder={t.booking.emailPlaceholder}
          type="email"
          autoComplete="email"
          required
          value={contact.email}
          onChange={set('email')}
          error={fields.customer_email?.[0]}
        />
        <Field
          label={t.auth.phone}
          placeholder={t.booking.phonePlaceholder}
          type="tel"
          autoComplete="tel"
          required
          maxLength={30}
          value={contact.phone}
          onChange={set('phone')}
          error={fields.customer_phone?.[0]}
        />
        <Button type="submit" className="w-full" disabled={pending || disabled}>
          {t.booking.guestSubmit}
        </Button>
      </form>
    </Card>
  );
}

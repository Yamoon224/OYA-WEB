'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useSyncExternalStore } from 'react';
import { Button, Card, Empty, Loading, Notice } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { formatDate, formatPrice, formatTime } from '@/lib/format';
import { t } from '@/lib/i18n';
import { useResendVerification, useUser } from '@/features/auth/hooks';
import { useAvailability } from '@/features/catalog/hooks';
import { clearDraft, loadDraft, saveDraft, type Draft } from './draft';
import { saveGuestToken } from './guest';
import { GuestForm } from './GuestForm';
import { useCreateBooking, useCreateGuestBooking, type Contact } from './hooks';

const nothing = () => () => {};

export function Tunnel() {
  // Read once on the client: the draft lives in sessionStorage.
  const hydrated = useSyncExternalStore(
    nothing,
    () => true,
    () => false,
  );
  return hydrated ? <Steps /> : <Loading />;
}

function Steps() {
  const router = useRouter();
  const [draft, setDraft] = useState(loadDraft);
  const [step, setStep] = useState<2 | 3>(2);
  const user = useUser();
  const create = useCreateBooking();
  const guest = useCreateGuestBooking();
  const resend = useResendVerification();

  if (!draft) {
    return (
      <Empty>
        {t.booking.none}{' '}
        <Link className="underline" href="/ressources">
          {t.search.submit}
        </Link>
      </Empty>
    );
  }
  if (user.isPending) return <Loading />;

  const error = create.error ?? guest.error;
  const taken = error instanceof ApiError && error.code === 'slot_unavailable';
  const submit = () =>
    create.mutate(draft, {
      onSuccess: (booking) => {
        clearDraft();
        router.push(`/reserver/confirmation/${booking.id}`);
      },
    });
  const submitAsGuest = (contact: Contact) =>
    guest.mutate(
      { draft, contact },
      {
        onSuccess: ({ data, access_token }) => {
          clearDraft();
          saveGuestToken(data.id, access_token);
          router.push(`/reserver/confirmation/${data.id}#cle=${access_token}`);
        },
      },
    );

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <ol className="flex gap-2 text-sm" aria-label={t.booking.steps.join(', ')}>
        {t.booking.steps.map((label, i) => (
          <li
            key={label}
            aria-current={i + 1 === step ? 'step' : undefined}
            className={`flex-1 border-b-4 pb-1 ${i + 1 <= step ? 'border-accent' : 'border-muted/30'}`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      <Card className="space-y-3">
        <h1 className="text-xl font-bold">{step === 2 ? t.booking.informations : t.booking.summary}</h1>
        <p className="font-medium">{draft.resourceName}</p>
        <When draft={draft} />
        <p>
          {t.booking.partySize} : {draft.partySize}
        </p>
        {(step === 3 || !user.data) && (
          <p>
            {t.booking.price} : {formatPrice(draft.price)} ({t.booking.payment})
          </p>
        )}
      </Card>

      {user.data && !user.data.email_verified && (
        <Notice>
          <p>{t.booking.verifyEmail}</p>
          {resend.isSuccess ? (
            <p>{t.booking.resent}</p>
          ) : (
            <Button variant="secondary" className="mt-2" onClick={() => resend.mutate()}>
              {t.booking.resend}
            </Button>
          )}
          <Button variant="secondary" className="mt-2 ml-2" onClick={() => void user.refetch()}>
            {t.common.retry}
          </Button>
        </Notice>
      )}

      {error && <Notice tone="error">{error.message}</Notice>}
      {taken && (
        <Alternatives
          draft={draft}
          onPick={(next) => {
            saveDraft(next);
            setDraft(loadDraft());
            create.reset();
            guest.reset();
          }}
        />
      )}

      {!user.data && (
        <>
          <GuestForm pending={guest.isPending} disabled={taken} error={guest.error} onSubmit={submitAsGuest} />
          <p className="text-center text-sm text-muted">{t.booking.orAccount}</p>
          <div className="flex gap-2">
            <Link
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border"
              href="/connexion?retour=/reserver"
            >
              {t.auth.login}
            </Link>
            <Link
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-md border"
              href="/inscription?retour=/reserver"
            >
              {t.auth.register}
            </Link>
          </div>
        </>
      )}

      {user.data?.email_verified && (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => (step === 3 ? setStep(2) : router.back())}>
            {t.common.back}
          </Button>
          {step === 2 ? (
            <div className="flex-1 space-y-2">
              <p>
                {user.data.name}, {user.data.email}
              </p>
              <Button className="w-full" onClick={() => setStep(3)}>
                {t.common.continue}
              </Button>
            </div>
          ) : (
            <Button className="flex-1" disabled={create.isPending || taken} onClick={submit}>
              {t.booking.submit}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function When({ draft }: { draft: Draft }) {
  if (draft.startsAt && draft.endsAt) {
    return (
      <p>
        {formatDate(draft.startsAt, draft.timeZone)}, {formatTime(draft.startsAt, draft.timeZone)} -{' '}
        {formatTime(draft.endsAt, draft.timeZone)}
      </p>
    );
  }
  return (
    <p>
      {draft.startDate} → {draft.endDate}
    </p>
  );
}

/** When a slot has just been taken, offer the closest free ones (spec 5.1). */
function Alternatives({ draft, onPick }: { draft: Draft; onPick: (draft: Draft) => void }) {
  const date = draft.startsAt
    ? new Intl.DateTimeFormat('en-CA', { timeZone: draft.timeZone }).format(new Date(draft.startsAt))
    : '';
  const availability = useAvailability(draft.resourceId, date, date, draft.partySize);
  const wanted = draft.startsAt ? Date.parse(draft.startsAt) : 0;
  const nearest = (availability.data ?? [])
    .filter((slot) => slot.available)
    .sort((a, b) => Math.abs(Date.parse(a.starts_at) - wanted) - Math.abs(Date.parse(b.starts_at) - wanted))
    .slice(0, 3);

  if (nearest.length === 0) return null;

  return (
    <div>
      <h2 className="font-medium">{t.booking.nearest}</h2>
      <div className="mt-2 flex flex-wrap gap-2">
        {nearest.map((slot) => (
          <Button
            key={slot.starts_at}
            variant="secondary"
            onClick={() => onPick({ ...draft, startsAt: slot.starts_at, endsAt: slot.ends_at })}
          >
            {formatTime(slot.starts_at, draft.timeZone)}
          </Button>
        ))}
      </div>
    </div>
  );
}

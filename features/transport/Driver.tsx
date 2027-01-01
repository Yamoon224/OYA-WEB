'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button, Card, Failure, Loading, Notice, buttonClass } from '@/components/ui';
import { fill, t } from '@/lib/i18n';
import { useDriver } from './hooks';

const onHashChange = (notify: () => void) => {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
};

/** Seconds between two positions sent, however often the phone reports one. */
const EVERY = 15;

export function Driver({ id }: { id: string }) {
  // The secret of the link, after the #: it only exists in the browser.
  const token = useSyncExternalStore(
    onHashChange,
    () => new URLSearchParams(window.location.hash.slice(1)).get('cle') ?? '',
    () => null,
  );
  if (token === null) return <Loading />;
  return token ? <Page id={id} token={token} /> : <Notice tone="error">{t.driver.noLink}</Notice>;
}

function Page({ id, token }: { id: string; token: string }) {
  const { state, update, answer } = useDriver(id, token);
  const [sharing, setSharing] = useState(false);
  const [refused, setRefused] = useState(false);
  const sentAt = useRef(0);
  const send = useRef(update.mutate);

  useEffect(() => {
    send.current = update.mutate;
  });

  useEffect(() => {
    if (!sharing) return;
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (Date.now() - sentAt.current < EVERY * 1000) return;
        sentAt.current = Date.now();
        send.current({ latitude: coords.latitude, longitude: coords.longitude });
      },
      () => {
        setRefused(true);
        setSharing(false);
      },
      { enableHighAccuracy: true },
    );
    return () => navigator.geolocation.clearWatch(watch);
  }, [sharing]);

  if (state.isPending) return <Loading />;
  if (state.error) return <Failure error={state.error} retry={() => void state.refetch()} />;
  const { driver_name: name, plate, available, ride } = state.data;
  const dial = ride?.passenger_phone.replace(/[^+0-9]/g, '');

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">
        {name} · {plate}
      </h1>
      <Card className="space-y-3">
        <Button
          className="w-full"
          variant={available ? 'primary' : 'secondary'}
          aria-pressed={available}
          onClick={() => update.mutate({ available: !available })}
        >
          {available ? t.driver.available : t.driver.busy}
        </Button>
        <Button
          className="w-full"
          variant="secondary"
          aria-pressed={sharing}
          onClick={() => {
            setRefused(false);
            sentAt.current = 0;
            setSharing(!sharing);
          }}
        >
          {sharing ? t.driver.stop : t.driver.share}
        </Button>
        {sharing && <p className="text-sm text-muted">{t.driver.keepOpen}</p>}
        {refused && <Notice tone="error">{t.transport.refused}</Notice>}
        {update.error && <Notice tone="error">{update.error.message}</Notice>}
      </Card>
      <div aria-live="polite">
        {!ride && <Notice>{t.driver.none}</Notice>}
        {ride && (
          <Card className="space-y-3">
            <h2 className="text-lg font-bold">
              {ride.status === 'requested' ? t.driver.incoming : fill(t.driver.current, { number: ride.number })}
            </h2>
            <p>
              <strong>{ride.passenger_name}</strong> · {ride.passenger_phone}
            </p>
            <p>
              {t.transport.destination} : {ride.destination}
              {ride.fare ? ` (${ride.fare})` : ''}
            </p>
            {ride.pickup.note && <p>{ride.pickup.note}</p>}
            <a
              className={`${buttonClass('secondary')} w-full`}
              href={`https://www.google.com/maps/dir/?api=1&destination=${ride.pickup.latitude},${ride.pickup.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              {t.driver.route}
            </a>
            <a className={`${buttonClass('secondary')} w-full`} href={`tel:${dial}`}>
              {t.driver.callPassenger}
            </a>
            {answer.error && <Notice tone="error">{answer.error.message}</Notice>}
            {ride.status === 'requested' ? (
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => answer.mutate({ ride: ride.id, status: 'accepted' })}>
                  {t.driver.accept}
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => answer.mutate({ ride: ride.id, status: 'declined' })}
                >
                  {t.driver.decline}
                </Button>
              </div>
            ) : (
              <Button className="w-full" onClick={() => answer.mutate({ ride: ride.id, status: 'completed' })}>
                {t.driver.complete}
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

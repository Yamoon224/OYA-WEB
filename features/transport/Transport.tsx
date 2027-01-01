'use client';

import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { Button, Card, Failure, Field, Loading, Notice, buttonClass } from '@/components/ui';
import { useUser } from '@/features/auth/hooks';
import { formatPrice } from '@/lib/format';
import { fill, t } from '@/lib/i18n';
import {
  useCancelRide,
  useFares,
  useNearbyTaxis,
  useRequestRide,
  useRide,
  type Position,
  type RideSecret,
} from './hooks';
import { loadRide, saveRide } from './storage';

const nothing = () => () => {};

export function Transport() {
  // The ride in progress is in localStorage: read in the browser only.
  const hydrated = useSyncExternalStore(
    nothing,
    () => true,
    () => false,
  );
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="text-2xl font-bold">{t.transport.title}</h1>
      {hydrated ? <Content /> : <Loading />}
    </div>
  );
}

function Content() {
  const [ride, setRide] = useState(loadRide);
  const keep = (next: RideSecret | null) => {
    saveRide(next);
    setRide(next);
  };
  return ride ? <Follow ride={ride} done={() => keep(null)} /> : <Search requested={keep} />;
}

function Search({ requested }: { requested: (ride: RideSecret) => void }) {
  const [position, setPosition] = useState<Position | null>(null);
  const [locating, setLocating] = useState(false);
  const [refused, setRefused] = useState(false);

  const locate = () => {
    setLocating(true);
    setRefused(false);
    if (!navigator.geolocation) {
      setLocating(false);
      setRefused(true);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        setPosition({ latitude: coords.latitude, longitude: coords.longitude });
      },
      () => {
        setLocating(false);
        setRefused(true);
      },
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  };

  return (
    <>
      <p className="text-muted">{t.transport.intro}</p>
      <Button className="w-full" variant={position ? 'secondary' : 'primary'} disabled={locating} onClick={locate}>
        {locating ? t.transport.locating : position ? t.transport.relocate : t.transport.locate}
      </Button>
      {refused && <Notice tone="error">{t.transport.refused}</Notice>}
      {position && <RequestForm position={position} requested={requested} />}
    </>
  );
}

function RequestForm({ position, requested }: { position: Position; requested: (ride: RideSecret) => void }) {
  const user = useUser();
  const taxis = useNearbyTaxis(position);
  const fares = useFares();
  const request = useRequestRide();
  const [chosen, setChosen] = useState('');
  const [fareId, setFareId] = useState('');
  const [destination, setDestination] = useState('');
  // One key per attempt: a double tap never calls two drivers.
  const [key, setKey] = useState(() => crypto.randomUUID());

  const pickFare = (id: string) => {
    setFareId(id);
    const fare = fares.data?.find((f) => f.id === id);
    if (fare) setDestination(fare.destination);
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? '').trim();
    request.mutate(
      {
        key,
        body: {
          taxi_id: chosen,
          passenger_name: value('name'),
          passenger_phone: value('phone'),
          pickup_latitude: position.latitude,
          pickup_longitude: position.longitude,
          pickup_note: value('note') || null,
          destination,
          fare_id: fareId || null,
        },
      },
      {
        onSuccess: ({ data: ride, access_token }) => requested({ id: ride.id, token: access_token }),
        onError: () => {
          setKey(crypto.randomUUID());
          void taxis.refetch();
        },
      },
    );
  };

  if (taxis.isPending) return <Loading />;
  if (taxis.error) return <Failure error={taxis.error} retry={() => void taxis.refetch()} />;
  if (taxis.data.length === 0) return <Notice>{t.transport.none}</Notice>;

  return (
    <form className="space-y-4" onSubmit={submit}>
      <Card className="space-y-2">
        <fieldset className="space-y-2">
          <legend className="text-lg font-bold">{t.transport.nearby}</legend>
          {taxis.data.map((taxi) => (
            <label
              key={taxi.id}
              className="flex cursor-pointer items-center gap-3 rounded-xl border border-muted/30 p-3 has-checked:border-accent has-checked:bg-surface"
            >
              <input
                type="radio"
                name="taxi"
                required
                checked={chosen === taxi.id}
                onChange={() => setChosen(taxi.id)}
              />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">
                  {taxi.driver} · {taxi.vehicle}
                </span>
                <span className="block text-sm text-muted">
                  {fill(t.transport.seats, { count: taxi.seats })}
                  {taxi.live ? ` · ${t.transport.live}` : ''}
                </span>
              </span>
              <span className="text-sm font-bold whitespace-nowrap">
                {fill(t.transport.km, { km: taxi.distance_km })}
              </span>
            </label>
          ))}
        </fieldset>
      </Card>
      <Card className="space-y-3">
        {!!fares.data?.length && (
          <label className="block space-y-1">
            <span className="block font-medium">{t.transport.fare}</span>
            <select
              className="min-h-12 w-full rounded-xl border border-muted/50 bg-background px-4"
              value={fareId}
              onChange={(e) => pickFare(e.target.value)}
            >
              <option value="">{t.transport.noFare}</option>
              {fares.data.map((fare) => (
                <option key={fare.id} value={fare.id}>
                  {fare.origin} → {fare.destination} : {formatPrice(fare.price)}
                </option>
              ))}
            </select>
          </label>
        )}
        <Field
          label={t.transport.destination}
          placeholder={t.transport.destinationPlaceholder}
          required
          maxLength={200}
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        />
        <Field label={t.transport.note} name="note" placeholder={t.transport.notePlaceholder} maxLength={200} />
        <Field
          key={`name-${user.data?.id ?? ''}`}
          label={t.auth.name}
          name="name"
          autoComplete="name"
          placeholder={t.booking.namePlaceholder}
          defaultValue={user.data?.name}
          required
          maxLength={80}
        />
        <Field
          key={`phone-${user.data?.id ?? ''}`}
          label={t.auth.phone}
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder={t.booking.phonePlaceholder}
          defaultValue={user.data?.phone ?? ''}
          required
          maxLength={30}
        />
        <p className="text-sm text-muted">{t.transport.share}</p>
        {request.error && <Notice tone="error">{request.error.message}</Notice>}
        <Button type="submit" className="w-full" disabled={request.isPending}>
          {t.transport.submit}
        </Button>
      </Card>
    </form>
  );
}

function Follow({ ride, done }: { ride: RideSecret; done: () => void }) {
  const followed = useRide(ride);
  const cancel = useCancelRide(ride);

  if (followed.isPending) return <Loading />;
  if (followed.error) {
    return (
      <>
        <Failure error={followed.error} retry={() => void followed.refetch()} />
        <Button variant="secondary" onClick={done}>
          {t.transport.another}
        </Button>
      </>
    );
  }
  const r = followed.data;
  const active = r.status === 'requested' || r.status === 'accepted';

  return (
    <Card className="space-y-3 text-center">
      <h2 className="text-xl font-bold" aria-live="polite">
        {t.transport.status[r.status]}
      </h2>
      <p>
        {r.number} · {r.destination}
        {r.price ? ` · ${formatPrice(r.price)}` : ''}
      </p>
      {r.driver && (
        <p>
          <strong>{r.driver.name}</strong>
          <br />
          {r.driver.vehicle} · {r.driver.plate}
        </p>
      )}
      {cancel.error && <Notice tone="error">{cancel.error.message}</Notice>}
      {active && r.driver && (
        <a className={`${buttonClass()} w-full`} href={`tel:${r.driver.phone.replace(/[^+0-9]/g, '')}`}>
          {fill(t.transport.call, { name: r.driver.name })}
        </a>
      )}
      {active ? (
        <Button variant="secondary" className="w-full" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
          {t.transport.cancel}
        </Button>
      ) : (
        <Button className="w-full" onClick={done}>
          {t.transport.another}
        </Button>
      )}
    </Card>
  );
}

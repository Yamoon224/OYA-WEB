import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Driver } from '@/features/transport/Driver';
import { Transport } from '@/features/transport/Transport';
import { answer, open, sent } from './helpers';

const ride = (status = 'requested') => ({
  id: 'r1',
  number: 'TX-1',
  status,
  call_status: 'simulated',
  passenger_name: 'Jane',
  passenger_phone: '+33 6 00 00 00 00',
  pickup: { latitude: 5.261, longitude: -3.926, note: null },
  destination: 'Hôtel Ivoire',
  fare: null,
  price: null,
  driver: { name: 'Koffi Yao', phone: '+225 07 11 22 33 44', vehicle: 'Toyota', plate: 'DEMO-001' },
  requested_at: '2027-01-01T10:00:00+00:00',
});

describe('taxi from my position', () => {
  beforeEach(() => {
    localStorage.clear();
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (ok: PositionCallback) =>
          ok({ coords: { latitude: 5.261, longitude: -3.926 } } as GeolocationPosition),
      },
    });
    answer('get', '/me', { title: 'Connexion requise', code: 'unauthenticated' }, 401);
    answer('get', '/transport/fares', { data: [] });
    answer('get', '/transport/taxis', {
      data: [{ id: 't1', driver: 'Koffi', vehicle: 'Toyota', seats: 4, distance_km: 0.7, live: true }],
    });
  });

  it('asks the chosen taxi to come, then offers to call the driver', async () => {
    answer('post', '/transport/rides', { data: ride(), access_token: 'secret' }, 201);
    answer('get', '/transport/rides/r1', { data: ride() });
    const { user } = open(<Transport />);

    await user.click(screen.getByRole('button', { name: 'Trouver les taxis près de moi' }));
    await user.click(await screen.findByRole('radio', { name: /Koffi/ }));
    await user.type(screen.getByLabelText('Destination'), 'Hôtel Ivoire');
    await user.type(screen.getByLabelText('Nom complet'), 'Jane');
    await user.type(screen.getByLabelText('Téléphone'), '+33 6 00 00 00 00');
    await user.click(screen.getByRole('button', { name: 'Appeler ce taxi' }));

    expect(await screen.findByRole('link', { name: 'Appeler Koffi Yao' })).toHaveAttribute(
      'href',
      'tel:+2250711223344',
    );
    expect(sent.find((r) => r.method === 'POST')?.body).toMatchObject({ taxi_id: 't1', pickup_latitude: 5.261 });
    expect(sent.find((r) => r.path === '/transport/rides/r1')?.headers.get('X-Ride-Token')).toBe('secret');
  });

  it('lets the driver accept from their link', async () => {
    window.location.hash = '#cle=driver';
    const state = { driver_name: 'Koffi Yao', plate: 'DEMO-001', available: true, ride: ride() };
    answer('get', '/transport/drivers/t1', { data: state });
    answer('post', '/transport/drivers/t1/rides/r1', { data: { ...state, ride: ride('accepted') } });
    const { user } = open(<Driver id="t1" />);

    await user.click(await screen.findByRole('button', { name: 'Accepter' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Course terminée' })).toBeVisible());
    expect(sent.find((r) => r.method === 'POST')?.headers.get('X-Driver-Token')).toBe('driver');
    window.location.hash = '';
    vi.restoreAllMocks();
  });
});

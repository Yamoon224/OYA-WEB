import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Confirmation } from '@/features/booking/Confirmation';
import { loadDraft, saveDraft } from '@/features/booking/draft';
import { MyBookings } from '@/features/booking/MyBookings';
import { Tunnel } from '@/features/booking/Tunnel';
import { account, answer, booking, open, resource, router, sent, slot } from './helpers';

const draft = () =>
  saveDraft({
    resourceId: '3',
    resourceName: 'Salle Baobab',
    timeZone: 'Africa/Abidjan',
    partySize: 2,
    price: resource.price,
    startsAt: slot(9).starts_at,
    endsAt: slot(9).ends_at,
  });

describe('booking tunnel', () => {
  it('offers a visitor to sign in and keeps the selection', async () => {
    draft();
    answer('get', '/me', { title: 'Connexion requise', code: 'unauthenticated' }, 401);
    open(<Tunnel />);

    expect(await screen.findByRole('link', { name: 'Se connecter' })).toHaveAttribute(
      'href',
      '/connexion?retour=/reserver',
    );
    expect(loadDraft()).not.toBeNull();
  });

  it('books without an account and opens the booking with its secret', async () => {
    draft();
    const key = loadDraft()?.key;
    answer('get', '/me', { title: 'Connexion requise', code: 'unauthenticated' }, 401);
    answer('post', '/guest/bookings', { data: booking('8'), access_token: 'secret' }, 201);
    const { user } = open(<Tunnel />);

    await user.type(await screen.findByLabelText('Nom complet'), 'Awa Koné');
    await user.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.type(screen.getByLabelText('Téléphone'), '+225 07 00 00 00 00');
    await user.click(screen.getByRole('button', { name: 'Réserver sans compte' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/reserver/confirmation/8#cle=secret'));
    const request = sent.find((r) => r.method === 'POST' && r.path === '/guest/bookings');
    expect(request?.headers.get('Idempotency-Key')).toBe(key);
    expect(request?.body).toMatchObject({ customer_email: 'awa@example.com' });
  });

  it('books with an idempotency key after the summary', async () => {
    draft();
    const key = loadDraft()?.key;
    answer('get', '/me', { user: account });
    answer('post', '/bookings', { data: booking('8', 'pending') }, 201);
    const { user } = open(<Tunnel />);

    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    await user.click(screen.getByRole('button', { name: 'Réserver' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/reserver/confirmation/8'));
    expect(sent.find((r) => r.method === 'POST' && r.path === '/bookings')?.headers.get('Idempotency-Key')).toBe(key);
    expect(loadDraft()).toBeNull();
  });

  it('proposes the nearest free slots when the chosen one has just been taken', async () => {
    draft();
    answer('get', '/me', { user: account });
    answer('post', '/bookings', { title: 'Ce créneau vient d’être pris', code: 'slot_unavailable' }, 409);
    answer('get', '/resources/3/availability', { data: [slot(9, false), slot(11)] });
    const { user } = open(<Tunnel />);

    await user.click(await screen.findByRole('button', { name: 'Continuer' }));
    await user.click(screen.getByRole('button', { name: 'Réserver' }));
    await user.click(await screen.findByRole('button', { name: '11:00' }));

    expect(loadDraft()?.startsAt).toBe(slot(11).starts_at);
    expect(screen.getByRole('button', { name: 'Réserver' })).toBeEnabled();
  });

  it('requires a confirmed e-mail address', async () => {
    draft();
    answer('get', '/me', { user: { ...account, email_verified: false } });
    answer('post', '/auth/email/resend', null, 204);
    const { user } = open(<Tunnel />);

    await user.click(await screen.findByRole('button', { name: 'Renvoyer le lien' }));

    expect(await screen.findByText('Un nouveau lien a été envoyé.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Continuer' })).toBeNull();
  });

  it('says when nothing is selected', () => {
    open(<Tunnel />);
    expect(screen.getByText(/Aucun créneau sélectionné/)).toBeVisible();
  });

  it('shows the reference and the calendar export once booked', async () => {
    answer('get', '/bookings/8', { data: booking('8', 'pending') });
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { user } = open(<Confirmation id="8" />);

    expect(await screen.findByRole('heading', { name: 'Votre demande est envoyée' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Ajouter à mon agenda' }));
    expect(click).toHaveBeenCalled();
  });
});

describe('a booking made without an account', () => {
  it('is read with the secret of the link and cancelled after confirmation', async () => {
    window.location.hash = '#cle=secret';
    answer('get', '/guest/bookings/8', { data: booking('8') });
    answer('post', '/guest/bookings/8/cancel', { data: booking('8', 'cancelled') });
    const { user } = open(<Confirmation id="8" />);

    await user.click(await screen.findByRole('button', { name: 'Annuler la réservation' }));
    expect(sent.some((r) => r.path.endsWith('/cancel'))).toBe(false);
    answer('get', '/guest/bookings/8', { data: booking('8', 'cancelled') });
    await user.click(screen.getByRole('button', { name: 'Annuler la réservation' }));

    expect(await screen.findByRole('heading', { name: 'Annulée' })).toBeVisible();
    expect(sent.find((r) => r.path === '/guest/bookings/8/cancel')?.headers.get('X-Booking-Token')).toBe('secret');
    expect(screen.queryByRole('link', { name: 'Voir mes réservations' })).toBeNull();
    window.location.hash = '';
  });
});

describe('my bookings', () => {
  const list = (...data: ReturnType<typeof booking>[]) => ({
    data,
    meta: { page: 1, per_page: 20, total: data.length },
  });

  beforeEach(() => answer('get', '/resources/3', { data: resource }));

  it('separates upcoming and past bookings, and cancels only after confirmation', async () => {
    answer('get', '/me/bookings', list(booking('1'), booking('2', 'cancelled', -3)));
    answer('post', '/bookings/1/cancel', { data: booking('1', 'cancelled') });
    const { user } = open(<MyBookings />);

    expect(await screen.findByRole('heading', { name: 'À venir' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Passées et annulées' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Annuler la réservation' }));
    expect(sent.some((r) => r.path === '/bookings/1/cancel')).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Confirmer' }));

    await waitFor(() => expect(sent.some((r) => r.path === '/bookings/1/cancel')).toBe(true));
  });

  it('moves a booking to another slot', async () => {
    answer('get', '/me/bookings', list(booking('1')));
    answer('get', '/resources/3', { data: { ...resource, auto_confirm: true } });
    answer('get', '/resources/3/availability', { data: [slot(14)] });
    answer('post', '/bookings/1/reschedule', { data: booking('1') });
    const { user } = open(<MyBookings />);

    await user.click(await screen.findByRole('button', { name: 'Reporter' }));
    await user.click(await screen.findByRole('button', { name: '14:00' }));
    await user.click(screen.getByRole('button', { name: 'Reporter' }));

    await waitFor(() =>
      expect(sent.find((r) => r.path === '/bookings/1/reschedule')?.body).toEqual({ starts_at: slot(14).starts_at }),
    );
  });

  it('does not offer to move a booking confirmed by hand', async () => {
    answer('get', '/me/bookings', list(booking('1')));
    answer('get', '/resources/3', { data: { ...resource, auto_confirm: false } });
    open(<MyBookings />);

    await screen.findByRole('button', { name: 'Annuler la réservation' });
    await waitFor(() => expect(sent.some((r) => r.path === '/resources/3')).toBe(true));
    expect(screen.queryByRole('button', { name: 'Reporter' })).toBeNull();
  });

  it('has an empty state and pages through long lists', async () => {
    answer('get', '/me/bookings', { data: [], meta: { page: 1, per_page: 20, total: 0 } });
    open(<MyBookings />);
    expect(await screen.findByText('Vous n’avez pas encore de réservation.')).toBeVisible();
  });

  it('shows the pages', async () => {
    answer('get', '/me/bookings', { data: [booking('1')], meta: { page: 1, per_page: 1, total: 3 } });
    const { user } = open(<MyBookings />);

    const nav = await screen.findByRole('navigation');
    await user.click(within(nav).getByRole('button', { name: 'Page suivante' }));
    expect(await screen.findByText('Page 2 sur 3')).toBeVisible();
  });
});

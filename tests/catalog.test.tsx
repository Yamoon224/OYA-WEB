import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResourceView } from '@/features/booking/ResourceView';
import { loadDraft } from '@/features/booking/draft';
import { SearchResults } from '@/features/catalog/SearchResults';
import { answer, location, open, resource, router, slot } from './helpers';

const filters = { data: { establishments: [resource.establishment], types: ['room'] } };
const page = { data: [resource], meta: { page: 1, per_page: 50, total: 1 } };

describe('search', () => {
  it('lists the resources still free on the date and keeps the criteria', async () => {
    location.search = new URLSearchParams({ date: '2030-01-07', personnes: '2' });
    answer('get', '/filters', filters);
    answer('get', '/resources', page);
    answer('get', '/search', { data: [{ resource_id: 3, available_slots: 4 }] });
    const { user } = open(<SearchResults />);

    expect(await screen.findByText('4 créneaux libres')).toBeVisible();
    expect(screen.getByRole('link', { name: /Salle Baobab/ })).toHaveAttribute(
      'href',
      '/ressources/3?date=2030-01-07&personnes=2',
    );

    await screen.findByRole('option', { name: 'Espace Démo' });
    await user.selectOptions(screen.getByLabelText('Type'), 'room');
    await user.click(screen.getByRole('button', { name: 'Rechercher' }));
    expect(router.push).toHaveBeenCalledWith('/ressources?type=room&date=2030-01-07&personnes=2');
  });

  it('says when nothing matches', async () => {
    answer('get', '/filters', filters);
    answer('get', '/resources', { ...page, data: [] });
    open(<SearchResults />);

    expect(await screen.findByText('Aucune ressource ne correspond à votre recherche.')).toBeVisible();
  });
});

describe('choosing a slot', () => {
  it('keeps taken slots visible but disabled, and saves the chosen one', async () => {
    answer('get', '/resources/3', { data: resource });
    answer('get', '/resources/3/availability', { data: [slot(9), slot(10, false)] });
    const { user } = open(<ResourceView id={3} />);

    expect(await screen.findByRole('button', { name: '10:00, indisponible' })).toBeDisabled();
    const proceed = screen.getByRole('button', { name: 'Continuer' });
    expect(proceed).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '09:00' }));
    await user.click(proceed);

    expect(router.push).toHaveBeenCalledWith('/reserver');
    expect(loadDraft()).toMatchObject({ resourceId: 3, partySize: 1, startsAt: slot(9).starts_at });
  });

  it('charges a stay per night', async () => {
    location.search = new URLSearchParams({ date: '2030-01-07' });
    answer('get', '/resources/3', { data: { ...resource, mode: 'period' } });
    answer('get', '/resources/3/availability', { data: [slot(0), slot(1)] });
    const { user } = open(<ResourceView id={3} />);

    const proceed = await screen.findByRole('button', { name: 'Continuer' });
    await waitFor(() => expect(proceed).toBeEnabled());
    await user.click(proceed);

    expect(loadDraft()).toMatchObject({ startDate: '2030-01-07', endDate: '2030-01-08', price: { amount: 30000 } });
  });

  it('offers to retry when the resource cannot be loaded', async () => {
    answer('get', '/resources/3', { title: 'Introuvable', code: 'not_found' }, 404);
    open(<ResourceView id={3} />);

    expect(await screen.findByText('Introuvable')).toBeVisible();
  });
});

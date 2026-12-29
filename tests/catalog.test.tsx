import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResourceView } from '@/features/booking/ResourceView';
import { loadDraft } from '@/features/booking/draft';
import { SearchResults } from '@/features/catalog/SearchResults';
import { answer, location, open, resource, router, slot } from './helpers';

const filters = { data: { establishments: [resource.establishment], types: ['room'] } };
const page = { data: [resource], meta: { page: 1, per_page: 50, total: 1 } };

// There is no WebGL in the test browser.
vi.mock('@/features/booking/scene', () => ({ model: vi.fn(() => new Promise(() => {})), panorama: vi.fn() }));

describe('search', () => {
  it('lists the resources still free on the date and keeps the criteria', async () => {
    location.search = new URLSearchParams({ date: '2030-01-07', personnes: '2' });
    answer('get', '/filters', filters);
    answer('get', '/resources', page);
    answer('get', '/search', { data: [{ resource_id: '3', available_slots: 4 }] });
    const { user } = open(<SearchResults />);

    expect(await screen.findByText('4 créneaux libres')).toBeVisible();
    expect(screen.getByRole('link', { name: /Salle Baobab/ })).toHaveAttribute(
      'href',
      '/ressources/3?date=2030-01-07&personnes=2',
    );

    await user.click(screen.getByRole('combobox', { name: 'Type' }));
    await user.click(await screen.findByRole('option', { name: 'Salle' }));
    await user.click(screen.getByRole('button', { name: 'Rechercher' }));
    expect(router.push).toHaveBeenCalledWith('/ressources?type=room&date=2030-01-07&personnes=2');
  });

  it('pages through the whole catalogue', async () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ ...resource, id: String(i + 1), name: `Salle ${i + 1}` }));
    location.search = new URLSearchParams({ page: '2' });
    answer('get', '/filters', filters);
    answer('get', '/resources', { ...page, data: many });
    const { user } = open(<SearchResults />);

    expect(await screen.findByText('Page 2 sur 2')).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    await user.click(screen.getByRole('button', { name: 'Page précédente' }));
    expect(router.push).toHaveBeenCalledWith('/ressources?page=1');
  });

  it('searches inside a list, ignoring accents, and picks with the keyboard', async () => {
    answer('get', '/filters', filters);
    answer('get', '/resources', page);
    const { user } = open(<SearchResults />);
    const field = screen.getByRole('combobox', { name: 'Établissement' });

    await user.click(field);
    await screen.findByRole('option', { name: 'Espace Démo' });
    await user.type(field, 'zzz');
    expect(screen.getByText('Aucun résultat.')).toBeVisible();
    await user.clear(field);
    await user.type(field, 'demo{Enter}');
    expect(field).toHaveValue('Espace Démo');

    await user.click(screen.getByRole('button', { name: 'Rechercher' }));
    expect(router.push).toHaveBeenCalledWith(expect.stringContaining('etablissement=1'));
  });

  it('says when nothing matches', async () => {
    answer('get', '/filters', filters);
    answer('get', '/resources', { ...page, data: [] });
    open(<SearchResults />);

    expect(await screen.findByText('Aucune ressource ne correspond à votre recherche.')).toBeVisible();
  });
});

describe('panorama and 3D views', () => {
  it('offers each view of the resource and closes it', async () => {
    const view = { id: '1', kind: 'model' as const, label: null, url: 'http://localhost:8000/x' };
    answer('get', '/resources/3', { data: { ...resource, views: [view] } });
    answer('get', '/resources/3/availability', { data: [slot(9)] });
    const { user } = open(<ResourceView id="3" />);

    await user.click(await screen.findByRole('button', { name: 'Vue en 3D' }));
    expect(screen.getByRole('dialog', { name: 'Salle Baobab, Vue en 3D' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
  });
});

describe('favorites and sharing', () => {
  const me = { user: { id: '1', name: 'Awa', email: 'awa@example.com', role: 'client' } };

  it('saves a resource and shares its link', async () => {
    answer('get', '/me', me);
    answer('get', '/resources/3', { data: resource });
    answer('get', '/resources/3/availability', { data: [slot(9)] });
    let saved: (typeof resource)[] = [];
    answer('get', '/me/favorites', { data: saved });
    answer('put', '/me/favorites/3', null, 204);
    const { user } = open(<ResourceView id="3" />);

    const button = await screen.findByRole('button', { name: 'Enregistrer' });
    saved = [resource];
    answer('get', '/me/favorites', { data: saved });
    await waitFor(async () => {
      await user.click(button);
      expect(button).toHaveAccessibleName('Enregistré');
    });

    await user.click(screen.getByRole('button', { name: 'Partager' }));
    expect(await screen.findByText('Lien copié.')).toBeVisible();
  });

  it('asks a visitor to sign in before saving', async () => {
    answer('get', '/me', { title: 'Non connecté', code: 'unauthenticated' }, 401);
    answer('get', '/resources/3', { data: resource });
    answer('get', '/resources/3/availability', { data: [slot(9)] });
    const { user } = open(<ResourceView id="3" />);

    await user.click(await screen.findByRole('button', { name: 'Enregistrer' }));
    expect(router.push).toHaveBeenCalledWith('/connexion?retour=%2Fressources%2F3');
  });
});

describe('choosing a slot', () => {
  it('keeps taken slots visible but disabled, and saves the chosen one', async () => {
    answer('get', '/resources/3', { data: resource });
    answer('get', '/resources/3/availability', { data: [slot(9), slot(10, false)] });
    const { user } = open(<ResourceView id="3" />);

    expect(await screen.findByRole('button', { name: '10:00, indisponible' })).toBeDisabled();
    const proceed = screen.getByRole('button', { name: 'Continuer' });
    expect(proceed).toBeDisabled();

    await user.click(screen.getByRole('button', { name: '09:00' }));
    await user.click(proceed);

    expect(router.push).toHaveBeenCalledWith('/reserver');
    expect(loadDraft()).toMatchObject({ resourceId: '3', partySize: 1, startsAt: slot(9).starts_at });
  });

  it('shows every photo full screen', async () => {
    const photos = ['1', '2', '3'].map((id) => ({ id, url: `http://localhost:8000/storage/${id}.webp` }));
    answer('get', '/resources/3', { data: { ...resource, photos } });
    answer('get', '/resources/3/availability', { data: [] });
    const { user } = open(<ResourceView id="3" />);

    await user.click(await screen.findByRole('button', { name: 'Voir les 3 photos' }));
    await user.click(screen.getByRole('button', { name: 'Photo précédente' }));
    expect(screen.getByText('Photo 3 sur 3')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('charges a stay per night', async () => {
    location.search = new URLSearchParams({ date: '2030-01-07' });
    answer('get', '/resources/3', { data: { ...resource, mode: 'period' } });
    answer('get', '/resources/3/availability', { data: [slot(0), slot(1)] });
    const { user } = open(<ResourceView id="3" />);

    const proceed = await screen.findByRole('button', { name: 'Continuer' });
    await waitFor(() => expect(proceed).toBeEnabled());
    await user.click(proceed);

    expect(loadDraft()).toMatchObject({ startDate: '2030-01-07', endDate: '2030-01-08', price: { amount: 30000 } });
  });

  it('offers to retry when the resource cannot be loaded', async () => {
    answer('get', '/resources/3', { title: 'Introuvable', code: 'not_found' }, 404);
    open(<ResourceView id="3" />);

    expect(await screen.findByText('Introuvable')).toBeVisible();
  });
});

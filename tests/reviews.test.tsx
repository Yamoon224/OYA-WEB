import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Reviews } from '@/features/reviews/Reviews';
import { account, answer, noReviews, open, sent } from './helpers';

const page = {
  data: [{ id: 'a', author: 'Awa', rating: 4, comment: 'Très bel espace.', created_at: '2030-01-02T10:00:00+00:00' }],
  summary: { count: 1, average: 4, distribution: [0, 0, 0, 1, 0] },
  meta: { page: 1, per_page: 6, total: 1 },
};

describe('reviews', () => {
  it('shows the ratings and invites a visitor to sign in', async () => {
    answer('get', '/me', {}, 401);
    answer('get', '/resources/3/reviews', page);
    open(<Reviews resourceId="3" />);

    expect(await screen.findByText('Très bel espace.')).toBeVisible();
    expect(screen.getAllByRole('img', { name: '4 sur 5' }).length).toBe(2);
    expect(await screen.findByRole('link', { name: 'Connectez-vous pour donner votre avis' })).toBeVisible();
  });

  it('publishes a rating and a comment', async () => {
    answer('get', '/me', { user: account });
    answer('get', '/resources/3/reviews', noReviews);
    answer('get', '/me/reviews/3', { data: { refusal: null, review: null } });
    answer('put', '/me/reviews/3', null, 204);
    const { user } = open(<Reviews resourceId="3" />);

    await user.click(await screen.findByRole('radio', { name: '5 sur 5' }));
    await user.type(screen.getByLabelText(/Votre commentaire/), 'Accueil parfait, à refaire.');
    await user.click(screen.getByRole('button', { name: 'Publier mon avis' }));

    await waitFor(() =>
      expect(sent.find((r) => r.method === 'PUT')?.body).toEqual({ rating: 5, comment: 'Accueil parfait, à refaire.' }),
    );
  });

  it('asks for a stay first', async () => {
    answer('get', '/me', { user: account });
    answer('get', '/resources/3/reviews', noReviews);
    answer('get', '/me/reviews/3', { data: { refusal: 'review_without_stay', review: null } });
    open(<Reviews resourceId="3" />);

    expect(await screen.findByText(/après une réservation/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Publier mon avis' })).toBeNull();
  });
});

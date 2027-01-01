import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ForgotPasswordForm, LoginForm, RegisterForm, ResetPasswordForm } from '@/features/auth/forms';
import { Profile } from '@/features/profile/Profile';
import { Shell, SignedIn } from '@/features/shell/Shell';
import { account, answer, location, open, router, sent } from './helpers';

const session = { user: account };

describe('signing in and up', () => {
  it('returns to the page asked for, never to another site', async () => {
    location.search = new URLSearchParams({ retour: '//evil.example' });
    answer('post', '/auth/login', session);
    const { user } = open(<LoginForm />);

    await user.click(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Adresse e-mail invalide.')).toBeVisible();

    await user.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.type(screen.getByLabelText('Mot de passe'), 'secret');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/mes-reservations'));
  });

  it('shows the message of a refused sign-in', async () => {
    answer('post', '/auth/login', { title: 'Identifiants incorrects', code: 'invalid_credentials' }, 422);
    const { user } = open(<LoginForm />);
    await user.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.type(screen.getByLabelText('Mot de passe'), 'faux');
    await user.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByText('Identifiants incorrects')).toBeVisible();
  });

  it('requires a long password and sends the consent choice', async () => {
    location.search = new URLSearchParams({ retour: '/reserver' });
    answer('post', '/auth/register', session, 201);
    const { user } = open(<RegisterForm />);

    await user.type(screen.getByLabelText('Nom complet'), 'Awa');
    await user.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.type(screen.getByLabelText(/^Mot de passe/), 'court');
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }));
    expect(await screen.findByText('Le mot de passe doit compter au moins 12 caractères.')).toBeVisible();

    await user.type(screen.getByLabelText(/^Mot de passe/), '-mais-plus-long');
    await user.click(screen.getByRole('button', { name: 'Créer un compte' }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/reserver'));
    expect(sent.find((r) => r.path === '/auth/register')?.body).toMatchObject({ marketing_consent: false });
  });

  it('asks for a reset link without saying whether the account exists', async () => {
    answer('post', '/auth/forgot-password', null, 204);
    const { user } = open(<ForgotPasswordForm />);
    await user.type(screen.getByLabelText('Adresse e-mail'), 'awa@example.com');
    await user.click(screen.getByRole('button', { name: 'Envoyer le lien' }));

    expect(await screen.findByText(/Si un compte existe/)).toBeVisible();
  });

  it('sets a new password with the token of the link', async () => {
    location.search = new URLSearchParams({ email: 'awa@example.com', token: 'jeton' });
    answer('post', '/auth/reset-password', null, 204);
    const { user } = open(<ResetPasswordForm />);
    await user.type(screen.getByLabelText(/Nouveau mot de passe/), 'un-mot-de-passe-long');
    await user.click(screen.getByRole('button', { name: 'Définir le mot de passe' }));

    expect(await screen.findByText(/Mot de passe modifié/)).toBeVisible();
    expect(sent.find((r) => r.path === '/auth/reset-password')?.body).toMatchObject({ token: 'jeton' });
  });
});

describe('profile', () => {
  it('saves, changes the password, exports and deletes the account', async () => {
    answer('get', '/me', session);
    answer('patch', '/me', session);
    answer('put', '/me/password', null, 204);
    answer('get', '/me/export', { profile: {} });
    answer('delete', '/me', null, 204);
    URL.createObjectURL = vi.fn(() => 'blob:x');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { user } = open(<Profile />);

    await user.click((await screen.findAllByRole('button', { name: 'Enregistrer' }))[0]!);
    expect(await screen.findByText('Modifications enregistrées.')).toBeVisible();

    await user.type(screen.getByLabelText('Mot de passe actuel'), 'ancien-mot-de-passe');
    await user.type(screen.getByLabelText(/Nouveau mot de passe/), 'nouveau-mot-de-passe');
    await user.click(screen.getAllByRole('button', { name: 'Enregistrer' })[1]!);
    await user.click(screen.getByRole('button', { name: 'Télécharger mes données' }));
    await waitFor(() => expect(URL.createObjectURL).toHaveBeenCalled());

    await user.click(screen.getByRole('button', { name: 'Supprimer mon compte' }));
    await user.type(screen.getByLabelText('Mot de passe'), 'ancien-mot-de-passe');
    await user.click(screen.getByRole('button', { name: 'Supprimer mon compte' }));

    await waitFor(() => expect(router.push).toHaveBeenCalledWith('/'));
    expect(sent.find((r) => r.method === 'DELETE' && r.path === '/me')?.body).toEqual({
      password: 'ancien-mot-de-passe',
    });
  });
});

describe('navigation', () => {
  it('shows the account links once signed in, and signs out', async () => {
    answer('get', '/me', session);
    answer('post', '/auth/logout', null, 204);
    const { user } = open(<Shell>contenu</Shell>);

    await user.click(await screen.findByRole('button', { name: 'Déconnexion' }));

    expect(await screen.findByRole('link', { name: 'Connexion' })).toBeVisible();
    expect(router.push).toHaveBeenCalledWith('/');
  });

  it('sends a visitor of a private page to sign in', async () => {
    answer('get', '/me', { code: 'unauthenticated' }, 401);
    open(<SignedIn path="/profil">privé</SignedIn>);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/connexion?retour=%2Fprofil'));
    expect(screen.queryByText('privé')).toBeNull();
  });
});

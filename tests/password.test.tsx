import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { Field } from '@/components/ui';

test('a password can be shown then hidden again', () => {
  render(<Field label="Mot de passe" type="password" defaultValue="secret" />);
  const field = screen.getByLabelText('Mot de passe');
  expect(field.getAttribute('type')).toBe('password');

  fireEvent.click(screen.getByRole('button', { name: 'Afficher le mot de passe' }));
  expect(field.getAttribute('type')).toBe('text');

  fireEvent.click(screen.getByRole('button', { name: 'Masquer le mot de passe' }));
  expect(field.getAttribute('type')).toBe('password');
});

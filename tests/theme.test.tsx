import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { ThemeToggle } from '@/features/shell/ThemeToggle';

test('the dark theme is chosen by the user and remembered', () => {
  render(<ThemeToggle initialDark={false} className="" />);
  const button = screen.getByRole('button', { name: 'Thème sombre' });
  expect(button.getAttribute('aria-pressed')).toBe('false');

  fireEvent.click(button);
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(document.cookie).toContain('theme=dark');

  fireEvent.click(button);
  expect(document.documentElement.dataset.theme).toBe('light');
  expect(document.cookie).toContain('theme=light');
});

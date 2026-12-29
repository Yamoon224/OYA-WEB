import { expect, test } from '@playwright/test';
import { backoffice, book, signIn } from './helpers';

test('a client cancels a booking and reception sees it cancelled', async ({ browser, page }) => {
  await signIn(page, '/connexion', 'client@example.com');
  const number = await book(page);

  await page.goto('/mes-reservations');
  const mine = page.locator('div.rounded-lg').filter({ hasText: number });
  await mine.getByRole('button', { name: 'Annuler la réservation' }).click();
  await mine.getByRole('button', { name: 'Confirmer' }).click();
  await expect(mine.getByText('Annulée')).toBeVisible();

  const staff = await (await browser.newContext()).newPage();
  await signIn(staff, `${backoffice}/connexion`, 'agent@example.com');
  await staff.getByRole('link', { name: 'Réservations', exact: true }).click();
  await staff.getByLabel('Client ou numéro').fill(number);
  await expect(staff.getByRole('row', { name: new RegExp(number) })).toContainText('Annulée');
});

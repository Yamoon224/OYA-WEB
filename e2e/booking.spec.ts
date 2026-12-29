import { expect, test } from '@playwright/test';

const backoffice = process.env.BACKOFFICE_URL ?? 'http://localhost:3001';
const password = 'mot-de-passe-demo';

test('a client books a slot, reception confirms it, the client sees it confirmed', async ({ browser, page }) => {
  const consoleErrors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && consoleErrors.push(message.text()));

  // Reception waits on its board before the request is made.
  const staff = await (await browser.newContext()).newPage();
  await staff.goto(`${backoffice}/connexion`);
  await staff.getByLabel('Adresse e-mail').fill('agent@example.com');
  await staff.getByLabel('Mot de passe', { exact: true }).fill(password);
  await staff.getByRole('button', { name: 'Se connecter' }).click();
  await expect(staff.getByRole('heading', { name: /En attente de confirmation/ })).toBeVisible();
  await expect(staff.getByText('Temps réel actif')).toBeVisible();

  // The client chooses a slot before signing in.
  await page.goto('/ressources');
  await page.getByRole('link', { name: /Salle Baobab/ }).click();
  // Not today: the minimum notice could rule every slot out.
  await page.locator('ul li button[aria-pressed]').nth(2).click();
  await page
    .getByRole('button', { name: /^\d{2}:\d{2}$/ })
    .and(page.locator(':enabled'))
    .first()
    .click();
  await page.getByRole('button', { name: 'Continuer' }).click();

  await page.getByRole('link', { name: 'Se connecter' }).click();
  await page.getByLabel('Adresse e-mail').fill('client@example.com');
  await page.getByLabel('Mot de passe', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();

  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Réserver' }).click();
  await expect(page.getByRole('heading', { name: 'Votre demande est envoyée' })).toBeVisible();
  const number = (await page.locator('strong').first().textContent()) ?? '';

  // The alert reaches the open board without a reload (spec: under 5 seconds).
  const request = staff.getByRole('listitem').filter({ hasText: number });
  await expect(request).toBeVisible({ timeout: 10_000 });
  await request.getByRole('button', { name: 'Confirmer' }).click();
  await expect(request).toBeHidden();

  await page.goto('/mes-reservations');
  await expect(page.locator('div.rounded-lg').filter({ hasText: number }).getByText('Confirmée')).toBeVisible();

  expect(consoleErrors.filter((e) => !e.includes('401'))).toEqual([]);
});

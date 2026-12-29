import { expect, type Page } from '@playwright/test';

export const backoffice = process.env.BACKOFFICE_URL ?? 'http://localhost:3001';
export const password = 'mot-de-passe-demo';

export async function signIn(page: Page, url: string, email: string): Promise<void> {
  await page.goto(url);
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).not.toHaveURL(/connexion/);
  // The backoffice signs in at its root: the address alone says nothing there.
  await expect(page.getByRole('button', { name: 'Se connecter' })).toBeHidden();
}

/** From the catalogue to the confirmation page; returns the booking number. */
export async function book(page: Page, resource: RegExp = /Salle Baobab/): Promise<string> {
  await page.goto('/ressources');
  await page.getByRole('link', { name: resource }).click();
  // Not today: the minimum notice could rule every slot out.
  await page.locator('ul li button[aria-pressed]').nth(3).click();
  await page
    .getByRole('button', { name: /^\d{2}:\d{2}$/ })
    .and(page.locator(':enabled'))
    .first()
    .click();
  await page.getByRole('button', { name: 'Réserver' }).click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await page.getByRole('button', { name: 'Réserver' }).click();
  await expect(page.getByRole('heading', { name: 'Votre demande est envoyée' })).toBeVisible();

  return (await page.locator('strong').first().textContent()) ?? '';
}

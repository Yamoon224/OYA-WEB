import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { backoffice, signIn } from './helpers';

/** Automated part of the WCAG 2.2 AA audit: it does not replace a manual one. */
async function audit(page: Page, url: string): Promise<string[]> {
  await page.goto(url);
  await expect(page.getByRole('heading').first()).toBeVisible();
  await page.waitForLoadState('networkidle').catch(() => {});

  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  // Text enlarged or a 360 px screen must not scroll sideways (spec 5.1).
  // Compared with the device, as a mobile browser widens its window to fit what overflows.
  const width = page.viewportSize()?.width ?? 0;
  const overflow = (await page.evaluate(() => document.documentElement.scrollWidth)) - width;

  return [
    ...violations.map((v) => `${url} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
    ...(overflow > 1 ? [`${url} scrolls sideways by ${overflow} px`] : []),
  ];
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    // The theme is the user's choice, kept in a cookie, not the device setting.
    const chosen = (name: string) => ({
      cookies: [
        {
          name,
          value: colorScheme,
          domain: 'localhost',
          path: '/',
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: 'Lax' as const,
        },
      ],
      origins: [],
    });
    test.use({ storageState: chosen('theme') });

    test('public and client pages have no detectable violation', async ({ page }) => {
      const found: string[] = [];
      for (const url of [
        '/',
        '/ressources',
        '/connexion',
        '/inscription',
        '/mentions-legales',
        '/confidentialite',
        '/cgu',
        '/cookies',
      ]) {
        found.push(...(await audit(page, url)));
      }
      await page.goto('/ressources');
      await page.getByRole('link', { name: /Salle Baobab/ }).click();
      await page.waitForURL(/ressources\/[0-9a-f-]{36}/);
      found.push(...(await audit(page, page.url())));

      await signIn(page, '/connexion', 'client@example.com');
      for (const url of ['/mes-reservations', '/profil']) found.push(...(await audit(page, url)));

      expect(found).toEqual([]);
    });

    test('backoffice pages have no detectable violation', async ({ browser }) => {
      const staff = await (await browser.newContext({ storageState: chosen('backoffice_theme') })).newPage();
      const found = await audit(staff, `${backoffice}/connexion`);
      await signIn(staff, `${backoffice}/connexion`, 'admin@example.com');
      const pages = [
        '',
        'reservations',
        'planning',
        'saisie',
        'ressources',
        'fermetures',
        'statistiques',
        'etablissements',
        'utilisateurs',
        'audit',
        'avis',
        'parametres',
      ];
      for (const path of pages) found.push(...(await audit(staff, `${backoffice}/${path}`)));
      await staff.goto(`${backoffice}/ressources`);
      const resource = await staff.getByRole('link', { name: /Salle Baobab/ }).getAttribute('href');
      found.push(...(await audit(staff, `${backoffice}${resource}`)));

      expect(found).toEqual([]);
    });
  });
}

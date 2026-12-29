import { defineConfig, devices } from '@playwright/test';

/**
 * Runs the real journey against the whole system. Start these first, on a database seeded with
 * `php artisan migrate:fresh --seed` and with BACKOFFICE_REQUIRE_2FA=false:
 * the API (8000), a queue worker, Reverb (8080), this site (3000) and the backoffice (3001).
 */
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: { baseURL: process.env.WEB_URL ?? 'http://localhost:3000', locale: 'fr-FR', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // The narrowest width the screens are designed for (spec 5.1).
    { name: 'mobile', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 740 } } },
  ],
});

import { chromium } from '@playwright/test';
const [d, tag] = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, isMobile: true });
const page = await context.newPage();
await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });
await page.getByLabel('Adresse e-mail').fill('admin@example.com');
await page.getByLabel('Mot de passe', { exact: true }).fill('mot-de-passe-demo');
await page.getByRole('button', { name: 'Se connecter' }).click();
await page.getByRole('heading', { name: 'Tableau de bord' }).waitFor({ timeout: 90000 });
const resources = await page.evaluate(async () => (await (await fetch('http://localhost:8000/api/v1/resources')).json()).data);
const routes = ['', 'statistiques', 'reservations', 'planning', 'saisie', 'courses', 'taxis', 'forfaits', 'ressources', `ressources/${resources[0].id}`, 'fermetures', 'etablissements', 'avis', 'utilisateurs', 'audit', 'parametres', 'profil', 'securite'];
for (const width of [360, 768]) {
  await page.setViewportSize({ width, height: width === 360 ? 780 : 1024 });
  for (const route of routes) {
    await page.goto(`http://localhost:3001/${route}`, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
    await page.waitForTimeout(700);
    const report = await page.evaluate(() => {
      const w = document.documentElement.clientWidth;
      const name = (e) => `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ').slice(0, 4).join('.')} "${(e.textContent || '').trim().slice(0, 25)}"`;
      const scroller = (e) => { for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX) && p !== document.body) return true; return false; };
      const out = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1) && !scroller(e) && getComputedStyle(e).position !== 'fixed'; });
      const small = [...document.querySelectorAll('button, a[href], select, input:not([type=hidden])')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && r.height < 32 && e.type !== 'checkbox' && e.type !== 'radio' && !e.closest('.leaflet-container'); });
      const tables = [...document.querySelectorAll('table')].map((t) => `${t.scrollWidth}px`);
      return { scroll: document.documentElement.scrollWidth - w, out: out.slice(0, 4).map(name), small: small.length + (small[0] ? ` ex ${name(small[0])}` : ''), tables };
    });
    console.log(width, route || 'accueil', JSON.stringify(report));
    await page.screenshot({ path: `${d}/${tag}-${width}-${(route || 'accueil').replace(/\/.*/, '_fiche')}.png`, fullPage: true });
  }
}
await browser.close();

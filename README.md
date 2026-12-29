# Site client

Next.js (App Router), pour les clients : recherche, réservation, mes réservations, profil.

```sh
cp .env.example .env.local
npm ci
npm run dev            # http://localhost:3000, l'[API](https://github.com/Yamoon224/OYA-BACKEND) doit tourner sur http://localhost:8000
```

## Vérifier

```sh
npm run check          # lint, types, tests avec couverture (70 % minimum), compilation
npm run api:generate   # après toute modification de contracts/openapi.yaml
```

### Parcours complet (Playwright)

`e2e/` contient la réservation confirmée depuis le [backoffice](https://github.com/Yamoon224/OYA-BACKOFFICE), l'annulation et le
contrôle automatique d'accessibilité (axe, thèmes clair et sombre) des deux interfaces, sur
ordinateur et en 360 px de large. Il faut une base
de démonstration neuve et dédiée, l'API avec `BACKOFFICE_REQUIRE_2FA=false`, la file d'attente,
Reverb, le site et le backoffice, puis :

```sh
npx playwright install chromium
npm run e2e
```

## Organisation

`app/` (pages), `features/` (écrans et logique par domaine), `components/ui/`, `lib/api/` (seul
endroit qui appelle le réseau). Les règles métier sont décidées par l'API.

Le suivi des erreurs s'active avec `NEXT_PUBLIC_SENTRY_DSN`.

Les pages « Mentions légales » et « Confidentialité » sont à compléter avant la mise en ligne.

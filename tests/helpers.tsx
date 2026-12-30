import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { setupServer } from 'msw/node';
import type { ReactNode } from 'react';
import { vi } from 'vitest';

export const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
export const location = { search: new URLSearchParams() };

// Changes first ask for the CSRF cookie.
export const server = setupServer(
  http.get('http://localhost:8000/sanctum/csrf-cookie', () => new HttpResponse(null, { status: 204 })),
);

/** Every request the screens sent to the API, to assert what was asked. */
export const sent: { method: string; path: string; body: unknown; headers: Headers }[] = [];
server.events.on('request:start', async ({ request }) => {
  const url = new URL(request.url);
  const body = await request
    .clone()
    .json()
    .catch(() => null);
  sent.push({ method: request.method, path: url.pathname.replace('/api/v1', ''), body, headers: request.headers });
});

type Method = 'get' | 'post' | 'patch' | 'put' | 'delete';

export function answer(method: Method, path: string, body: JsonBodyType, status = 200) {
  server.use(
    http[method](`http://localhost:8000/api/v1${path}`, () =>
      status === 204 ? new HttpResponse(null, { status }) : HttpResponse.json(body, { status }),
    ),
  );
}

export function open(screen: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return { user: userEvent.setup(), ...render(<QueryClientProvider client={client}>{screen}</QueryClientProvider>) };
}

export const account = {
  id: '1',
  name: 'Awa Koné',
  email: 'awa@example.com',
  phone: null,
  role: 'client',
  email_verified: true,
  two_factor_enabled: false,
  marketing_consent: false,
  disabled: false,
  establishment_ids: [],
};

export const resource = {
  id: '3',
  amenities: [] as ('wifi' | 'kitchen')[],
  bedrooms: [] as { name: string; beds: string }[],
  name: 'Salle Baobab',
  type: 'room',
  description: 'Grande salle',
  mode: 'slot',
  capacity: 8,
  duration_minutes: 60,
  price: { amount: 15000, currency: 'XOF' },
  auto_confirm: false,
  cancellation_hours: 24,
  establishment: {
    id: '1',
    name: 'Espace Démo',
    address: 'Plateau',
    timezone: 'Africa/Abidjan',
    email: null,
    phone: null,
  },
  photos: [{ id: '1', url: 'http://localhost:8000/storage/a.webp' }],
  views: [],
};

const inDays = (days: number, hour: number) => {
  const date = new Date(Date.now() + days * 86_400_000);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString().replace('.000Z', '+00:00');
};

export const slot = (hour: number, available = true) => ({
  starts_at: inDays(2, hour),
  ends_at: inDays(2, hour + 1),
  available,
  remaining: available ? 1 : 0,
});

export const booking = (id: string, status = 'confirmed', days = 2) => ({
  id,
  number: `R-${id}`,
  status,
  resource: { id: '3', name: 'Salle Baobab' },
  establishment_id: '1',
  timezone: 'Africa/Abidjan',
  starts_at: inDays(days, 9),
  ends_at: inDays(days, 10),
  expires_at: null,
  party_size: 2,
  price: { amount: 15000, currency: 'XOF' },
  cancellation_hours: 24,
});

export const noReviews = {
  data: [],
  summary: { count: 0, average: null, distribution: [0, 0, 0, 0, 0] },
  meta: { page: 1, per_page: 6, total: 0 },
};

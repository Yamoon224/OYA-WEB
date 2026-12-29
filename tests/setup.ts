import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { location, router, sent, server } from './helpers';

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => '/',
  useSearchParams: () => location.search,
}));

beforeAll(() => server.listen());
afterAll(() => server.close());
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  server.resetHandlers();
  location.search = new URLSearchParams();
  sent.length = 0;
  vi.clearAllMocks();
});

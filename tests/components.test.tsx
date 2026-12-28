import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { SlotGrid } from '@/features/catalog/SlotPicker';
import { api, unwrap } from '@/lib/api/client';

const server = setupServer();
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('SlotGrid', () => {
  it('shows taken slots but does not let them be picked', async () => {
    const onSelect = vi.fn();
    render(
      <SlotGrid
        timeZone="UTC"
        selected={null}
        onSelect={onSelect}
        slots={[
          {
            starts_at: '2027-01-05T09:00:00+00:00',
            ends_at: '2027-01-05T10:00:00+00:00',
            available: false,
            remaining: 0,
          },
          {
            starts_at: '2027-01-05T10:00:00+00:00',
            ends_at: '2027-01-05T11:00:00+00:00',
            available: true,
            remaining: 8,
          },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: '09:00, indisponible' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '10:00' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe('API client', () => {
  it('turns a problem response into an ApiError with its stable code', async () => {
    server.use(
      http.get('http://localhost:8000/api/v1/filters', () =>
        HttpResponse.json(
          { code: 'slot_unavailable', title: 'Pris', status: 409, type: 'about:blank' },
          { status: 409 },
        ),
      ),
    );

    await expect(unwrap(api.GET('/filters'))).rejects.toMatchObject({
      status: 409,
      code: 'slot_unavailable',
      message: 'Pris',
    });
  });
});

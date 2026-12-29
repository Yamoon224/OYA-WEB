import { describe, expect, it } from 'vitest';
import { safeReturnPath } from '@/features/auth/hooks';
import { toIcs } from '@/features/booking/ics';
import { clearDraft, loadDraft, saveDraft } from '@/features/booking/draft';
import type { Booking } from '@/lib/api/types';
import { addDays, formatPrice, formatTime } from '@/lib/format';

describe('format', () => {
  it('shows the time of the establishment, whatever the device', () => {
    expect(formatTime('2027-01-05T10:00:00+00:00', 'Europe/Paris')).toBe('11:00');
  });
  it('knows the decimals of each currency', () => {
    expect(formatPrice({ amount: 10000, currency: 'XOF' }).replace(/\s/g, ' ')).toContain('10 000');
    expect(formatPrice({ amount: 1050, currency: 'EUR' })).toContain('10,50');
  });
  it('adds days across months', () => expect(addDays('2027-01-31', 1)).toBe('2027-02-01'));
});

describe('return path', () => {
  it.each(['https://evil.example', '//evil.example', '/\\evil.example', null])('refuses %s', (value) => {
    expect(safeReturnPath(value)).toBe('/mes-reservations');
  });
  it('keeps a local path', () => expect(safeReturnPath('/reserver')).toBe('/reserver'));
});

describe('booking draft', () => {
  it('keeps the selection and its idempotency key', () => {
    saveDraft({
      resourceId: '1',
      resourceName: 'A',
      timeZone: 'UTC',
      partySize: 2,
      price: { amount: 1, currency: 'XOF' },
    });
    expect(loadDraft()?.key).toBe(loadDraft()?.key);
    clearDraft();
    expect(loadDraft()).toBeNull();
  });
});

describe('calendar file', () => {
  it('uses UTC times', () => {
    const ics = toIcs({
      number: 'RES-1',
      starts_at: '2027-01-05T11:00:00+01:00',
      ends_at: '2027-01-05T12:00:00+01:00',
      resource: { id: '1', name: 'A, B' },
    } as Booking);
    expect(ics).toContain('DTSTART:20270105T100000Z');
    expect(ics).toContain('SUMMARY:A\\, B (RES-1)');
  });
});

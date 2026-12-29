/** The selection survives a detour through login or registration (CL-05). */
export interface Draft {
  resourceId: string;
  resourceName: string;
  timeZone: string;
  partySize: number;
  price: { amount: number; currency: string };
  startsAt?: string;
  endsAt?: string;
  startDate?: string;
  endDate?: string;
  /** Idempotency key: a double tap or a retry never books twice. */
  key: string;
}

const STORAGE = 'booking-draft';

export function saveDraft(draft: Omit<Draft, 'key'>): void {
  sessionStorage.setItem(STORAGE, JSON.stringify({ ...draft, key: crypto.randomUUID() }));
}

export function loadDraft(): Draft | null {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE) ?? 'null') as Draft | null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  sessionStorage.removeItem(STORAGE);
}

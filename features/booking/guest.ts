/** The secret of a booking made without an account: in the e-mailed link, and kept for this visit. */
const storageKey = (id: string) => `guest-booking:${id}`;

export function saveGuestToken(id: string, token: string): void {
  sessionStorage.setItem(storageKey(id), token);
}

export function guestToken(id: string): string {
  return new URLSearchParams(window.location.hash.slice(1)).get('cle') ?? sessionStorage.getItem(storageKey(id)) ?? '';
}

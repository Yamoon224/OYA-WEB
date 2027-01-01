import type { RideSecret } from './hooks';

/** The ride in progress, kept on the device so that a reload does not lose the driver. */
const STORAGE = 'taxi-ride';

export function loadRide(): RideSecret | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE) ?? 'null') as RideSecret | null;
  } catch {
    return null;
  }
}

export function saveRide(ride: RideSecret | null): void {
  if (ride) localStorage.setItem(STORAGE, JSON.stringify(ride));
  else localStorage.removeItem(STORAGE);
}

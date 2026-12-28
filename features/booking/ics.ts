import type { Booking } from '@/lib/api/types';

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
const escape = (text: string) => text.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');

/** Calendar file understood by device agendas (CL-11). */
export function toIcs(booking: Booking): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Reservation//FR',
    'BEGIN:VEVENT',
    `UID:${booking.number}@reservation`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(booking.starts_at)}`,
    `DTEND:${stamp(booking.ends_at)}`,
    `SUMMARY:${escape(`${booking.resource.name} (${booking.number})`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadIcs(booking: Booking): void {
  const url = URL.createObjectURL(new Blob([toIcs(booking)], { type: 'text/calendar' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${booking.number}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

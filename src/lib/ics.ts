/** iCalendar (RFC 5545) export for a booking, so renters and hosts can add it to any calendar app. */

const IST_OFFSET_MS = 330 * 60 * 1000;

export type IcsBooking = {
  code: string;
  title: string;
  address: string;
  city: string;
  region: string;
  /** Venue wall-clock times stored as UTC (see formatVenueDateTime). */
  startAt: Date;
  endAt: Date;
  url: string;
  createdAt?: Date;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** 20261230T043000Z */
export function icsUtc(d: Date) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

/** Venue times are stored as if IST were UTC, so shift back 5h30m to get the real instant. */
export const venueToInstant = (d: Date) => new Date(d.getTime() - IST_OFFSET_MS);

/** Escape text for use in an iCalendar field. */
export function escapeIcsText(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Folds a content line at 75 octets with a leading space on continuation lines. */
export function foldLine(line: string) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const ch of line) {
    const bytes = encoder.encode(ch).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) {
      parts.push(current);
      current = "";
      size = 0;
    }
    current += ch;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function bookingToIcs(b: IcsBooking, now = new Date()) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SpaceShare//Bookings//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${b.code}@spaceshare`,
    `DTSTAMP:${icsUtc(b.createdAt ?? now)}`,
    `DTSTART:${icsUtc(venueToInstant(b.startAt))}`,
    `DTEND:${icsUtc(venueToInstant(b.endAt))}`,
    `SUMMARY:${escapeIcsText(`SpaceShare: ${b.title}`)}`,
    `LOCATION:${escapeIcsText(`${b.address}, ${b.city}, ${b.region}`)}`,
    `DESCRIPTION:${escapeIcsText(`Booking ${b.code}\n${b.url}`)}`,
    `URL:${b.url}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

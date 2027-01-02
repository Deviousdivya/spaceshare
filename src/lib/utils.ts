import { clsx, type ClassValue } from "clsx";

export const cn = (...inputs: ClassValue[]) => clsx(inputs);

/** Formats paise as rupees with Indian digit grouping, e.g. 12345600 -> ₹1,23,456. */
export function formatMoney(paise: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

/** Shortens text at a word boundary, adding an ellipsis only when something was cut. */
export function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : max).replace(/[,.;:\s]+$/, "")}…`;
}

/** Turn text into a URL-friendly slug. */
export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export const citySlug = (city: string) => slugify(city);

/**
 * Venue wall-clock times are stored as UTC so they never shift with the viewer's timezone.
 * India has a single timezone, so times that include a clock reading are labelled IST.
 */
export function formatVenueDateTime(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  const showsTime = !("timeStyle" in opts) || opts.timeStyle !== undefined;
  const out = new Intl.DateTimeFormat("en-IN", { timeZone: "UTC", dateStyle: "medium", timeStyle: "short", ...opts }).format(date);
  return showsTime ? `${out} IST` : out;
}

/** Formats a real moment, such as when something was signed, in Indian time. */
export function formatInstant(date: Date) {
  return `${new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }).format(date)} IST`;
}

export const formatVenueDate = (d: Date) => formatVenueDateTime(d, { timeStyle: undefined });

/** "Start → end", repeating the date only when the booking ends on a later day. */
export function formatVenueRange(start: Date, end: Date) {
  const sameDay = toDateKey(start) === toDateKey(end);
  return `${formatVenueDateTime(start)} → ${formatVenueDateTime(end, sameDay ? { dateStyle: undefined } : {})}`;
}

export function minutesToLabel(mins: number) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? ":" + String(m).padStart(2, "0") : ""} ${suffix}`;
}

export function randomCode(prefix = "SS") {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `${prefix}-${out}`;
}

export const toDateKey = (d: Date) => d.toISOString().slice(0, 10);
export const parseDateKey = (s: string) => new Date(`${s}T00:00:00.000Z`);

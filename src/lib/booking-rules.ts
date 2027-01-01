import type { BookingUnit } from "@prisma/client";
import { MIN_LEAD_MINUTES } from "./constants";

export type Interval = { start: Date; end: Date };
export type WeeklyRule = { weekday: number; openMinute: number; closeMinute: number };

export type Schedule = {
  rules: WeeklyRule[];
  blockedDateKeys: string[];
  busy: Interval[];
  minHours: number;
};

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export const overlaps = (a: Interval, b: Interval) => a.start < b.end && b.start < a.end;
export const dateKey = (d: Date) => d.toISOString().slice(0, 10);
export const minutesOfDay = (d: Date) => d.getUTCHours() * 60 + d.getUTCMinutes();

/** Add calendar months to a date in UTC. */
export function addMonthsUTC(d: Date, months: number) {
  const out = new Date(d);
  const day = out.getUTCDate();
  out.setUTCDate(1);
  out.setUTCMonth(out.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(out.getUTCFullYear(), out.getUTCMonth() + 1, 0)).getUTCDate();
  out.setUTCDate(Math.min(day, lastDay));
  return out;
}

/** Turn "N units starting at X" into a concrete [start, end) interval. */
export function computeRange(unit: BookingUnit, startAt: Date, quantity: number): Interval {
  if (unit === "HOUR") return { start: startAt, end: new Date(startAt.getTime() + quantity * HOUR_MS) };
  const midnight = new Date(Date.UTC(startAt.getUTCFullYear(), startAt.getUTCMonth(), startAt.getUTCDate()));
  if (unit === "DAY") return { start: midnight, end: new Date(midnight.getTime() + quantity * DAY_MS) };
  return { start: midnight, end: addMonthsUTC(midnight, quantity) };
}

function* eachDateKey(range: Interval) {
  for (let t = Date.UTC(range.start.getUTCFullYear(), range.start.getUTCMonth(), range.start.getUTCDate()); t < range.end.getTime(); t += DAY_MS) {
    yield dateKey(new Date(t));
  }
}

/** Returns a human-readable reason the booking is impossible, or null when it is valid. */
export function validateBooking(
  unit: BookingUnit,
  quantity: number,
  range: Interval,
  schedule: Schedule,
  now = new Date(),
): string | null {
  if (!(range.end > range.start)) return "End must be after start";
  if (range.start.getTime() < now.getTime() + MIN_LEAD_MINUTES * 60_000) {
    return `Bookings must start at least ${MIN_LEAD_MINUTES} minutes from now`;
  }

  if (unit === "HOUR") {
    if (quantity < schedule.minHours) return `Minimum booking is ${schedule.minHours} hour${schedule.minHours > 1 ? "s" : ""}`;
    if (dateKey(range.start) !== dateKey(new Date(range.end.getTime() - 1))) return "Hourly bookings cannot span multiple days";
    if (minutesOfDay(range.start) % 30 !== 0) return "Start time must be on the hour or half hour";
    const rule = schedule.rules.find((r) => r.weekday === range.start.getUTCDay());
    if (!rule) return "The space is closed on that day";
    const startMin = minutesOfDay(range.start);
    const endMin = startMin + quantity * 60;
    if (startMin < rule.openMinute || endMin > rule.closeMinute) return "Outside of the space's opening hours";
  }

  for (const key of eachDateKey(range)) {
    if (schedule.blockedDateKeys.includes(key)) return `The space is unavailable on ${key}`;
  }

  if (schedule.busy.some((b) => overlaps(b, range))) return "That time is already booked";
  return null;
}

export type Slot = { startMinute: number; available: boolean };

/** Hour-by-hour availability for one calendar day; used by the booking widget. */
export function hourlySlots(key: string, schedule: Schedule, now = new Date()): Slot[] {
  const day = new Date(`${key}T00:00:00.000Z`);
  const rule = schedule.rules.find((r) => r.weekday === day.getUTCDay());
  if (!rule || schedule.blockedDateKeys.includes(key)) return [];

  const slots: Slot[] = [];
  for (let m = rule.openMinute; m + 60 <= rule.closeMinute; m += 60) {
    const start = new Date(day.getTime() + m * 60_000);
    const interval = { start, end: new Date(start.getTime() + HOUR_MS) };
    const tooSoon = start.getTime() < now.getTime() + MIN_LEAD_MINUTES * 60_000;
    slots.push({ startMinute: m, available: !tooSoon && !schedule.busy.some((b) => overlaps(b, interval)) });
  }
  return slots;
}

export type DayStatus = "open" | "full" | "closed" | "past";

/** Month calendar summary: which days can still be booked. */
export function monthStatus(year: number, month: number, schedule: Schedule, now = new Date()): Record<string, DayStatus> {
  const out: Record<string, DayStatus> = {};
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  for (let d = 1; d <= days; d++) {
    const date = new Date(Date.UTC(year, month, d));
    const key = dateKey(date);
    if (date.getTime() + DAY_MS <= now.getTime()) {
      out[key] = "past";
      continue;
    }
    const rule = schedule.rules.find((r) => r.weekday === date.getUTCDay());
    if (!rule || schedule.blockedDateKeys.includes(key)) {
      out[key] = "closed";
      continue;
    }
    const dayInterval = { start: date, end: new Date(date.getTime() + DAY_MS) };
    const anyFree = hourlySlots(key, schedule, now).some((s) => s.available);
    const fullyBlocked = schedule.busy.some((b) => b.start <= dayInterval.start && b.end >= dayInterval.end);
    out[key] = anyFree && !fullyBlocked ? "open" : "full";
  }
  return out;
}

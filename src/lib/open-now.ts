import { minutesToLabel } from "./utils";

export type HoursRule = { weekday: number; openMinute: number; closeMinute: number };
export type OpenStatus = { open: boolean; label: string };

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY = 1440;
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Whether a space is open at `now`, using India Standard Time because venue hours are IST wall-clock.
 * A closeMinute above 1440 means the space stays open past midnight into the next day.
 */
export function openStatus(rules: HoursRule[], now = new Date()): OpenStatus {
  if (rules.length === 0) return { open: false, label: "Hours not set" };
  const local = new Date(now.getTime() + IST_OFFSET_MS);
  const weekday = local.getUTCDay();
  const minute = local.getUTCHours() * 60 + local.getUTCMinutes();
  const byDay = new Map(rules.map((r) => [r.weekday, r]));

  const today = byDay.get(weekday);
  if (today && minute >= today.openMinute && minute < today.closeMinute) {
    return { open: true, label: `Open now · closes ${minutesToLabel(today.closeMinute)}` };
  }
  const yesterday = byDay.get((weekday + 6) % 7);
  if (yesterday && yesterday.closeMinute > DAY && minute + DAY < yesterday.closeMinute) {
    return { open: true, label: `Open now · closes ${minutesToLabel(yesterday.closeMinute)}` };
  }

  if (today && minute < today.openMinute) return { open: false, label: `Closed · opens today at ${minutesToLabel(today.openMinute)}` };
  for (let offset = 1; offset <= 7; offset++) {
    const day = (weekday + offset) % 7;
    const rule = byDay.get(day);
    if (rule) return { open: false, label: `Closed · opens ${offset === 1 ? "tomorrow" : DAY_NAMES[day]} at ${minutesToLabel(rule.openMinute)}` };
  }
  return { open: false, label: "Closed" };
}

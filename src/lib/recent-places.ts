import type { Suggestion } from "./locations/types";

const KEY = "spaceshare:recent-places";
const STATE_KEY = "spaceshare:state";
const MAX = 4;

const same = (a: Suggestion, b: Suggestion) => a.type === b.type && a.name === b.name && a.city === b.city && a.state === b.state;

/** Newest first, without duplicates. */
export const addRecentPlace = (list: Suggestion[], next: Suggestion) => [next, ...list.filter((s) => !same(s, next))].slice(0, MAX);

export function readRecentPlaces(): Suggestion[] {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((s) => s?.name && s?.state && s?.type).slice(0, MAX) : [];
  } catch {
    return [];
  }
}

/** Storage can be blocked or full; remembering searches is only a convenience. */
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

export const rememberPlace = (s: Suggestion) => save(KEY, JSON.stringify(addRecentPlace(readRecentPlaces(), s)));
export const rememberState = (state: string) => save(STATE_KEY, state);

export function readState() {
  try {
    return localStorage.getItem(STATE_KEY) ?? "";
  } catch {
    return "";
  }
}

import type { Suggestion } from "./types";

/** How far around a landmark counts as "near" it. */
export const LANDMARK_RADIUS_KM = 8;

/** Query parameters that search for listings at a suggested place. */
export function placeParams(s: Suggestion): Record<string, string> {
  if (s.type === "city") return { state: s.state, city: s.city };
  if (s.type === "locality") return { state: s.state, city: s.city, area: s.name };
  return { state: s.state, near: s.name, lat: String(s.lat), lng: String(s.lng), radius: String(LANDMARK_RADIUS_KM) };
}

/** Text shown in the search box for a chosen place. */
export function placeLabel(p: { city?: string; area?: string; near?: string; q?: string }) {
  if (p.area) return p.city ? `${p.area}, ${p.city}` : p.area;
  return p.near ?? p.city ?? p.q ?? "";
}

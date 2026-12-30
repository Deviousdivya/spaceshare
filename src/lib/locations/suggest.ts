import data from "@/data/in-places.json";
import { CITIES } from "@/lib/india";
import { aliasTargets, canonicalCity } from "./aliases";
import { CURATED_LOCALITIES } from "./curated";
import { addressHasArea } from "./match-address";
import { matchRank, normalize } from "./text";
import type { PlaceType, Suggestion } from "./types";

/** A published listing, reduced to what suggestions need for counting. */
export type ListingPlace = { city: string; region: string; address: string };

type Place = {
  type: PlaceType;
  name: string;
  city: string;
  state: string;
  key: string;
  /** "noida sector 62", so a city and area can be typed together. */
  fullKey: string;
  weight: number;
  lat?: number;
  lng?: number;
  kind?: string;
};

type Data = {
  cities: (string | number)[][];
  localities: (string | number)[][];
  landmarks: (string | number)[][];
};

const LAUNCH = new Map(CITIES.map((c) => [c.city, c]));
const placeKey = (p: { type: PlaceType; name: string; city: string; state: string }) =>
  `${p.type}|${p.state}|${p.city}|${normalize(p.name)}`;

function buildPlaces(src: Data): Place[] {
  const places = new Map<string, Place>();
  const add = (p: Omit<Place, "key" | "fullKey">) => {
    const key = placeKey(p);
    if (!places.has(key)) places.set(key, { ...p, key: normalize(p.name), fullKey: normalize(`${p.city} ${p.name}`) });
  };

  // Launch cities go first so their names and states win over gazetteer spellings.
  for (const c of CITIES) add({ type: "city", name: c.city, city: c.city, state: c.state, lat: c.lat, lng: c.lng, weight: 1e8 });
  for (const [rawName, state, lat, lng, population] of src.cities) {
    const name = canonicalCity(String(rawName));
    if (LAUNCH.has(name)) continue;
    add({ type: "city", name, city: name, state: String(state), lat: Number(lat), lng: Number(lng), weight: Number(population) });
  }
  for (const [city, names] of Object.entries(CURATED_LOCALITIES)) {
    const info = LAUNCH.get(city)!;
    for (const name of names) add({ type: "locality", name, city, state: info.state, weight: 1e6 });
  }
  for (const [name, city, state, lat, lng] of src.localities) {
    add({ type: "locality", name: String(name), city: canonicalCity(String(city)), state: String(state), lat: Number(lat), lng: Number(lng), weight: 1 });
  }
  for (const [name, city, state, lat, lng, kind] of src.landmarks) {
    add({ type: "landmark", name: String(name), city: canonicalCity(String(city)), state: String(state), lat: Number(lat), lng: Number(lng), kind: String(kind), weight: 0 });
  }
  return [...places.values()];
}

let cache: Place[] | undefined;
const allPlaces = () => (cache ??= buildPlaces(data as Data));

function countFor(place: Place, listings: ListingPlace[]) {
  const city = normalize(place.city);
  return listings.filter(
    (l) =>
      l.region === place.state &&
      normalize(l.city) === city &&
      (place.type === "city" || addressHasArea(l.address, place.name)),
  ).length;
}

const TYPE_ORDER: Record<PlaceType, number> = { city: 0, locality: 1, landmark: 2 };
const byName = new Intl.Collator("en", { numeric: true }).compare;

export function suggestPlaces({
  q = "",
  state,
  listings = [],
  limit = 12,
}: {
  q?: string;
  state?: string;
  listings?: ListingPlace[];
  limit?: number;
}): Suggestion[] {
  const query = normalize(q);
  const inState = allPlaces().filter((p) => !state || p.state === state);

  // Listing counts are looked up per city, which keeps each count cheap.
  const byCity = new Map<string, ListingPlace[]>();
  for (const l of listings) {
    const key = `${l.region}|${normalize(l.city)}`;
    byCity.set(key, [...(byCity.get(key) ?? []), l]);
  }
  const counted = (p: Place) => countFor(p, byCity.get(`${p.state}|${normalize(p.city)}`) ?? []);
  const toSuggestion = (p: Place, count = counted(p)): Suggestion => ({
    type: p.type, name: p.name, city: p.city, state: p.state, lat: p.lat, lng: p.lng, kind: p.kind, count,
  });

  if (!query) {
    // Nothing typed yet: the busiest and biggest cities.
    return inState
      .filter((p) => p.type === "city")
      .map((p) => ({ p, count: counted(p) }))
      .sort((a, b) => b.count - a.count || b.p.weight - a.p.weight)
      .slice(0, Math.min(limit, 8))
      .map(({ p, count }) => toSuggestion(p, count));
  }

  const aliases = new Set(aliasTargets(query));
  const matches = inState
    .flatMap((p) => {
      let rank: number | null = matchRank(p.key, query);
      if (p.type === "city" && aliases.has(p.name)) rank = Math.min(rank ?? 1, 1);
      // "noida sec" matches Noida's sectors.
      if (rank === null && p.type !== "city" && query.includes(" ") && p.fullKey.startsWith(query)) rank = 1;
      return rank === null ? [] : [{ p, rank, count: counted(p) }];
    })
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        TYPE_ORDER[a.p.type] - TYPE_ORDER[b.p.type] ||
        b.count - a.count ||
        b.p.weight - a.p.weight ||
        byName(a.p.name, b.p.name),
    );

  let cities = matches.filter((m) => m.p.type === "city").slice(0, 5);
  const localities = matches.filter((m) => m.p.type === "locality");

  // Show the areas of the best matching city, so "n" already offers Noida's sectors.
  const top = cities[0];
  if (top && top.rank <= 1) {
    const areas = inState
      .filter((p) => p.type === "locality" && p.city === top.p.name && p.state === top.p.state)
      .map((p) => ({ p, rank: 1, count: counted(p) }))
      .sort((a, b) => b.count - a.count || b.p.weight - a.p.weight || byName(a.p.name, b.p.name));
    const listed = new Set(localities.map((m) => m.p));
    localities.push(...areas.filter((a) => !listed.has(a.p)));
    // Leave room on screen for those areas.
    if (areas.length) cities = cities.slice(0, 3);
  }

  // Exact names first, then areas that actually have listings.
  localities.sort((a, b) => Number(a.rank > 0) - Number(b.rank > 0) || b.count - a.count);

  const landmarks = matches.filter((m) => m.p.type === "landmark").slice(0, 3);
  const room = Math.max(limit - cities.length - landmarks.length, 0);
  return [...cities, ...localities.slice(0, room), ...landmarks].slice(0, limit).map((m) => toSuggestion(m.p, m.count));
}

/** Coordinates of a known place, used to widen a search around it. */
export function findPlace(type: PlaceType, name: string, state?: string) {
  const key = normalize(name);
  return allPlaces().find((p) => p.type === type && p.key === key && (!state || p.state === state));
}

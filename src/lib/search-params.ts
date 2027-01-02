import type { SpaceCategory, BookingUnit } from "@prisma/client";
import { CATEGORIES } from "./constants";
import { STATES } from "./india";
import type { SearchParams } from "./spaces";

type Raw = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | undefined) => {
  if (v === undefined || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/** A number inside [min, max], or undefined so a bad value is ignored rather than queried. */
const within = (n: number | undefined, min: number, max: number) => (n !== undefined && n >= min && n <= max ? n : undefined);
const whole = (n: number | undefined) => (n === undefined ? undefined : Math.floor(n));

export function parseSearchParams(raw: Raw): SearchParams {
  const category = one(raw.category);
  const unit = one(raw.unit);
  const sort = one(raw.sort);
  const state = one(raw.state);
  return {
    q: one(raw.q)?.slice(0, 80) || undefined,
    state: (STATES as readonly string[]).includes(state ?? "") ? state : undefined,
    city: one(raw.city)?.slice(0, 80) || undefined,
    area: one(raw.area)?.slice(0, 80) || undefined,
    near: one(raw.near)?.slice(0, 80) || undefined,
    category: category && category in CATEGORIES ? (category as SpaceCategory) : undefined,
    unit: unit === "HOUR" || unit === "DAY" || unit === "MONTH" ? (unit as BookingUnit) : undefined,
    minPrice: within(num(one(raw.minPrice)), 0, 10_000_000),
    maxPrice: within(num(one(raw.maxPrice)), 1, 10_000_000),
    capacity: within(whole(num(one(raw.capacity))), 1, 5000),
    lat: within(num(one(raw.lat)), -90, 90),
    lng: within(num(one(raw.lng)), -180, 180),
    radiusKm: within(num(one(raw.radius)), 1, 500),
    sort: ["recommended", "price_asc", "price_desc", "rating", "distance", "newest"].includes(sort ?? "") ? (sort as SearchParams["sort"]) : undefined,
    page: within(whole(num(one(raw.page))), 1, 10_000),
  };
}

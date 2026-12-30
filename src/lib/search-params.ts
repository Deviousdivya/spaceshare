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
    minPrice: num(one(raw.minPrice)),
    maxPrice: num(one(raw.maxPrice)),
    capacity: num(one(raw.capacity)),
    lat: num(one(raw.lat)),
    lng: num(one(raw.lng)),
    radiusKm: num(one(raw.radius)),
    sort: ["recommended", "price_asc", "price_desc", "rating", "distance", "newest"].includes(sort ?? "") ? (sort as SearchParams["sort"]) : undefined,
    page: num(one(raw.page)),
  };
}

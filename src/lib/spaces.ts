import "server-only";
import type { Prisma, SpaceCategory, BookingUnit } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { db } from "./db";
import { boundingBox, haversineKm } from "./geo";
import { canonicalCity } from "./locations/aliases";
import { addressHasArea } from "./locations/match-address";

export const spaceCardSelect = {
  id: true,
  slug: true,
  title: true,
  category: true,
  city: true,
  region: true,
  lat: true,
  lng: true,
  capacity: true,
  images: true,
  hourlyRateCents: true,
  dailyRateCents: true,
  monthlyRateCents: true,
  currency: true,
  ratingAvg: true,
  ratingCount: true,
  owner: { select: { name: true, subscription: { select: { plan: true, currentPeriodEnd: true } } } },
} satisfies Prisma.SpaceSelect;

export type SpaceCard = Prisma.SpaceGetPayload<{ select: typeof spaceCardSelect }> & { distanceKm?: number; featured: boolean };

export type SearchParams = {
  q?: string;
  state?: string;
  city?: string;
  area?: string; // locality within the city
  near?: string; // name of the landmark that lat/lng came from
  category?: SpaceCategory;
  unit?: BookingUnit;
  minPrice?: number; // rupees per selected unit
  maxPrice?: number;
  capacity?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  sort?: "recommended" | "price_asc" | "price_desc" | "rating" | "distance" | "newest";
  page?: number;
  pageSize?: number;
};

const rateField = { HOUR: "hourlyRateCents", DAY: "dailyRateCents", MONTH: "monthlyRateCents" } as const;

export const isFeatured = (o: { subscription: { plan: string; currentPeriodEnd: Date | null } | null }) =>
  o.subscription?.plan === "PREMIUM" && (!o.subscription.currentPeriodEnd || o.subscription.currentPeriodEnd > new Date());

export async function searchSpaces(p: SearchParams) {
  const pageSize = Math.min(p.pageSize ?? 12, 48);
  const page = Math.max(p.page ?? 1, 1);
  const geo = p.lat !== undefined && p.lng !== undefined ? { lat: p.lat, lng: p.lng } : null;
  const radiusKm = p.radiusKm ?? 25;

  const where: Prisma.SpaceWhereInput = { status: "PUBLISHED" };
  if (p.category) where.category = p.category;
  if (p.capacity) where.capacity = { gte: p.capacity };
  if (p.state) where.region = p.state;
  if (p.city) where.city = { equals: canonicalCity(p.city), mode: "insensitive" };
  if (p.area) {
    // Queried live, not from the cache, so a newly published listing is found straight away.
    const listed = await db.space.findMany({
      where: { status: "PUBLISHED", ...(p.city ? { city: where.city } : {}), ...(p.state ? { region: p.state } : {}) },
      select: { address: true },
    });
    where.address = { in: listed.filter((l) => addressHasArea(l.address, p.area!)).map((l) => l.address) };
  }
  if (p.q) {
    where.OR = [
      { title: { contains: p.q, mode: "insensitive" } },
      { description: { contains: p.q, mode: "insensitive" } },
      { city: { contains: canonicalCity(p.q), mode: "insensitive" } },
      { address: { contains: p.q, mode: "insensitive" } },
      { region: { contains: p.q, mode: "insensitive" } },
      { amenities: { has: p.q } },
    ];
  }
  const field = rateField[p.unit ?? "HOUR"];
  if (p.unit || p.minPrice || p.maxPrice) {
    where[field] = {
      not: null,
      ...(p.minPrice ? { gte: p.minPrice * 100 } : {}),
      ...(p.maxPrice ? { lte: p.maxPrice * 100 } : {}),
    };
  }
  if (geo) {
    const b = boundingBox(geo, radiusKm);
    where.lat = { gte: b.minLat, lte: b.maxLat };
    where.lng = { gte: b.minLng, lte: b.maxLng };
  }

  const sort = p.sort ?? (geo ? "distance" : "recommended");
  const orderBy: Prisma.SpaceOrderByWithRelationInput[] =
    sort === "price_asc" ? [{ [field]: { sort: "asc", nulls: "last" } }]
    : sort === "price_desc" ? [{ [field]: { sort: "desc", nulls: "last" } }]
    : sort === "rating" ? [{ ratingAvg: "desc" }, { ratingCount: "desc" }]
    : sort === "newest" ? [{ createdAt: "desc" }]
    : [{ owner: { subscription: { plan: "desc" } } }, { ratingAvg: "desc" }, { createdAt: "desc" }];

  const decorate = (rows: Prisma.SpaceGetPayload<{ select: typeof spaceCardSelect }>[]): SpaceCard[] =>
    rows.map((r) => ({
      ...r,
      featured: isFeatured(r.owner),
      distanceKm: geo ? haversineKm(geo, r) : undefined,
    }));

  if (geo) {
    // Exact distance needs every candidate in the bounding box; the box keeps this set small.
    const candidates = decorate(await db.space.findMany({ where, select: spaceCardSelect, orderBy, take: 500 }))
      .filter((s) => (s.distanceKm ?? 0) <= radiusKm);
    if (sort === "distance") candidates.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    return { items: candidates.slice((page - 1) * pageSize, page * pageSize), total: candidates.length, page, pageSize };
  }

  const [rows, total] = await Promise.all([
    db.space.findMany({ where, select: spaceCardSelect, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
    db.space.count({ where }),
  ]);
  return { items: decorate(rows), total, page, pageSize };
}

export async function getSpaceBySlug(slug: string) {
  return db.space.findUnique({
    where: { slug },
    include: {
      owner: { select: { id: true, name: true, bio: true, createdAt: true, subscription: true } },
      availability: { orderBy: { weekday: "asc" } },
      reviews: { orderBy: { createdAt: "desc" }, take: 10, include: { author: { select: { name: true } } } },
    },
  });
}

/** City, state and address of every published listing, for counts beside place suggestions. */
export const listingPlaces = unstable_cache(async function listingPlacesUncached() {
  return db.space.findMany({ where: { status: "PUBLISHED" }, select: { city: true, region: true, address: true } });
}, ["listing-places"], { revalidate: 300, tags: ["spaces"] });

export const cityStats = unstable_cache(async function cityStatsUncached() {
  const rows = await db.space.groupBy({
    by: ["city", "region"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
    orderBy: { _count: { city: "desc" } },
    take: 12,
  });
  return rows.map((r) => ({ city: r.city, region: r.region, count: r._count._all }));
}, ["city-stats"], { revalidate: 600, tags: ["spaces"] });

export const categoryCounts = unstable_cache(async function categoryCountsUncached() {
  const rows = await db.space.groupBy({ by: ["category"], where: { status: "PUBLISHED" }, _count: { _all: true } });
  return Object.fromEntries(rows.map((r) => [r.category, r._count._all])) as Partial<Record<SpaceCategory, number>>;
}, ["category-counts"], { revalidate: 600, tags: ["spaces"] });

/** Recompute a space's rating and review count from its reviews. */
export async function recalcRating(spaceId: string) {
  const agg = await db.review.aggregate({ where: { spaceId }, _avg: { rating: true }, _count: { _all: true } });
  await db.space.update({
    where: { id: spaceId },
    data: { ratingAvg: Math.round((agg._avg.rating ?? 0) * 10) / 10, ratingCount: agg._count._all },
  });
}

/** Same-category listings (preferring the same city) for internal linking and cross-sell. */
export async function similarSpaces(space: { id: string; category: SpaceCategory; city: string }, take = 3) {
  const rows = await db.space.findMany({
    where: { status: "PUBLISHED", id: { not: space.id }, category: space.category },
    select: spaceCardSelect,
    orderBy: [{ ratingAvg: "desc" }, { createdAt: "desc" }],
    take: 30,
  });
  rows.sort((a, b) => Number(b.city === space.city) - Number(a.city === space.city));
  return rows.slice(0, take).map((r) => ({ ...r, featured: isFeatured(r.owner) })) as SpaceCard[];
}

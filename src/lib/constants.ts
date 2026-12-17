import type { SpaceCategory, BookingUnit } from "@prisma/client";

export const SITE_NAME = "SpaceShare";
export const SITE_TAGLINE = "Rent unused business spaces by the hour, day or month";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Fee model. The renter pays a service fee on top; the owner pays commission out of the payout. */
export const RENTER_FEE_RATE = 0.08;
export const COMMISSION_RATE = { FREE: 0.12, PREMIUM: 0.05 } as const;
export const FREE_PLAN_MAX_LISTINGS = 3;
export const PREMIUM_PRICE_CENTS = 2900;
export const PENDING_HOLD_MINUTES = 15;
export const MIN_LEAD_MINUTES = 60;

export const CATEGORIES: Record<SpaceCategory, { label: string; slug: string; blurb: string; emoji: string }> = {
  MEETING_ROOM: { label: "Meeting rooms", slug: "meeting-rooms", emoji: "🪑", blurb: "Boardrooms and huddle rooms for workshops, interviews and client meetings." },
  KITCHEN: { label: "Commercial kitchens", slug: "kitchens", emoji: "🍳", blurb: "Licensed kitchens for caterers, food startups and pop-up chefs." },
  STUDIO: { label: "Studios", slug: "studios", emoji: "🎬", blurb: "Photo, video, podcast and music studios with gear on site." },
  STORAGE: { label: "Storage", slug: "storage", emoji: "📦", blurb: "Secure short and long-term storage for inventory and equipment." },
  WAREHOUSE: { label: "Warehouses", slug: "warehouses", emoji: "🏭", blurb: "Pallet space and fulfilment floors with loading access." },
  OFFICE: { label: "Private offices", slug: "offices", emoji: "🏢", blurb: "Day offices and monthly desks without a long lease." },
  EVENT_SPACE: { label: "Event spaces", slug: "event-spaces", emoji: "🎉", blurb: "Venues for launches, pop-ups, classes and gatherings." },
  WORKSHOP: { label: "Workshops", slug: "workshops", emoji: "🛠️", blurb: "Maker spaces and workshops with tools and benches." },
};

export const CATEGORY_BY_SLUG = Object.fromEntries(
  Object.entries(CATEGORIES).map(([key, v]) => [v.slug, key as SpaceCategory]),
) as Record<string, SpaceCategory>;

export const UNIT_LABEL: Record<BookingUnit, { singular: string; plural: string; per: string }> = {
  HOUR: { singular: "hour", plural: "hours", per: "hr" },
  DAY: { singular: "day", plural: "days", per: "day" },
  MONTH: { singular: "month", plural: "months", per: "mo" },
};

export const AMENITIES = [
  "Wi-Fi", "Parking", "Wheelchair access", "Air conditioning", "Projector", "Whiteboard",
  "Kitchenette", "Loading dock", "24/7 access", "CCTV", "Restrooms", "Natural light",
  "Soundproofing", "Lighting kit", "Freight elevator", "Forklift", "Climate control", "Tools provided",
] as const;

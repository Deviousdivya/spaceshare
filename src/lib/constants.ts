import type { SpaceCategory, BookingUnit } from "@prisma/client";

export const SITE_NAME = "SpaceShare";
export const SITE_TAGLINE = "Rent unused business spaces across India by the hour, day or month";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Fee model. The renter pays a service fee on top; the owner pays commission out of the payout. */
export const RENTER_FEE_RATE = 0.08;
/** GST charged on the platform's own fees (renter service fee and owner commission). */
export const PLATFORM_GST_RATE = 0.18;
export const COMMISSION_RATE = { FREE: 0.12, PREMIUM: 0.05 } as const;
export const FREE_PLAN_MAX_LISTINGS = 3;
/** All money amounts are stored in paise (1/100 rupee). */
export const PREMIUM_PRICE_CENTS = 99900;
export const PREMIUM_PERIOD_DAYS = 30;
export const PENDING_HOLD_MINUTES = 15;
export const MIN_LEAD_MINUTES = 60;

export const CATEGORIES: Record<SpaceCategory, { label: string; slug: string; blurb: string; emoji: string }> = {
  MEETING_ROOM: { label: "Meeting rooms", slug: "meeting-rooms", emoji: "🪑", blurb: "Boardrooms and huddle rooms for workshops, interviews and client meetings." },
  KITCHEN: { label: "Cloud & commercial kitchens", slug: "kitchens", emoji: "🍳", blurb: "FSSAI-ready kitchens for cloud kitchen brands, caterers, bakers and food startups." },
  STUDIO: { label: "Studios", slug: "studios", emoji: "🎬", blurb: "Photo, video, podcast and music studios with gear on site." },
  STORAGE: { label: "Storage", slug: "storage", emoji: "📦", blurb: "Secure godown and storage space for D2C inventory, equipment and seasonal stock." },
  WAREHOUSE: { label: "Warehouses", slug: "warehouses", emoji: "🏭", blurb: "Pallet space and fulfilment floors with dock access for e-commerce and distribution." },
  OFFICE: { label: "Private offices", slug: "offices", emoji: "🏢", blurb: "Day offices and monthly cabins without a long lease or lock-in." },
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
  "Wi-Fi", "Car parking", "Two-wheeler parking", "Wheelchair access", "Air conditioning", "Projector", "Whiteboard",
  "Kitchenette", "Loading dock", "24/7 access", "CCTV", "Restrooms", "Natural light",
  "Soundproofing", "Lighting kit", "Freight elevator", "Lift", "Forklift", "Climate control", "Tools provided",
  "Power backup", "Fire safety compliant", "Chai & water",
] as const;

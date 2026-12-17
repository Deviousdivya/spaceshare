import { z } from "zod";
import { AMENITIES } from "./constants";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const dollars = z
  .union([z.literal(""), z.coerce.number().min(1, "Minimum $1").max(100000)])
  .transform((v) => (v === "" ? null : Math.round(Number(v) * 100)));

export const spaceSchema = z
  .object({
    title: z.string().trim().min(6, "Title must be at least 6 characters").max(90),
    description: z.string().trim().min(40, "Describe the space in at least 40 characters").max(4000),
    category: z.enum(["MEETING_ROOM", "KITCHEN", "STUDIO", "STORAGE", "WAREHOUSE", "OFFICE", "EVENT_SPACE", "WORKSHOP"]),
    address: z.string().trim().min(5).max(160),
    city: z.string().trim().min(2).max(80),
    region: z.string().trim().min(2).max(80),
    country: z.string().trim().length(2).toUpperCase().default("US"),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    capacity: z.coerce.number().int().min(1).max(5000),
    areaSqft: z.union([z.literal(""), z.coerce.number().int().min(1)]).transform((v) => (v === "" ? null : Number(v))),
    amenities: z.array(z.enum(AMENITIES)).default([]),
    images: z.array(z.string().url()).min(1, "Add at least one photo").max(10),
    rules: z.string().trim().max(1500).optional().transform((v) => v || null),
    hourlyRateCents: dollars,
    dailyRateCents: dollars,
    monthlyRateCents: dollars,
    minHours: z.coerce.number().int().min(1).max(12).default(1),
  })
  .refine((v) => v.hourlyRateCents || v.dailyRateCents || v.monthlyRateCents, {
    message: "Set at least one price (hourly, daily or monthly)",
    path: ["hourlyRateCents"],
  });

export const bookingSchema = z.object({
  spaceId: z.string().min(1),
  unit: z.enum(["HOUR", "DAY", "MONTH"]),
  quantity: z.coerce.number().int().min(1).max(366),
  startAt: z.string().datetime({ offset: true }),
  guests: z.coerce.number().int().min(1).max(5000),
  purpose: z.string().trim().max(300).optional(),
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Tell others a bit more (10+ characters)").max(1200),
});

export const availabilitySchema = z.array(
  z.object({
    weekday: z.number().int().min(0).max(6),
    openMinute: z.number().int().min(0).max(1439),
    closeMinute: z.number().int().min(1).max(1440),
  }).refine((r) => r.closeMinute > r.openMinute, "Closing time must be after opening time"),
);

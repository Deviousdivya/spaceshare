import { describe, expect, it } from "vitest";
import { bookingSchema, reviewSchema, signupSchema, spaceSchema } from "./validation";

const validSpace = {
  title: "Bright boardroom in Midtown",
  description: "A bright, quiet meeting room with a large display, fast Wi-Fi and plenty of natural light.",
  category: "MEETING_ROOM",
  address: "123 Main St",
  city: "New York",
  region: "NY",
  country: "us",
  lat: "40.7",
  lng: "-74.0",
  capacity: "10",
  areaSqft: "",
  amenities: ["Wi-Fi"],
  images: ["https://images.unsplash.com/photo-1"],
  hourlyRateCents: "45",
  dailyRateCents: "",
  monthlyRateCents: "",
  minHours: "2",
};

describe("spaceSchema", () => {
  it("converts dollar inputs to cents and normalises fields", () => {
    const r = spaceSchema.parse(validSpace);
    expect(r.hourlyRateCents).toBe(4500);
    expect(r.dailyRateCents).toBeNull();
    expect(r.country).toBe("US");
    expect(r.areaSqft).toBeNull();
    expect(r.minHours).toBe(2);
  });
  it("requires at least one price", () => {
    const r = spaceSchema.safeParse({ ...validSpace, hourlyRateCents: "" });
    expect(r.success).toBe(false);
  });
  it("requires a photo and rejects unknown amenities", () => {
    expect(spaceSchema.safeParse({ ...validSpace, images: [] }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, amenities: ["Hot tub"] }).success).toBe(false);
  });
  it("rejects out-of-range coordinates", () => {
    expect(spaceSchema.safeParse({ ...validSpace, lat: "95" }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, lng: "-181" }).success).toBe(false);
  });
});

describe("signupSchema", () => {
  it("lowercases emails and enforces password length", () => {
    expect(signupSchema.parse({ name: "Ada Lovelace", email: "ADA@Example.com", password: "longenough1" }).email).toBe("ada@example.com");
    expect(signupSchema.safeParse({ name: "Ada Lovelace", email: "ada@example.com", password: "short" }).success).toBe(false);
  });
});

describe("bookingSchema", () => {
  it("coerces numbers and validates ISO datetimes", () => {
    const r = bookingSchema.parse({ spaceId: "abc", unit: "HOUR", quantity: "3", startAt: "2030-01-07T10:00:00.000Z", guests: "4" });
    expect(r.quantity).toBe(3);
    expect(bookingSchema.safeParse({ spaceId: "abc", unit: "WEEK", quantity: 1, startAt: "2030-01-07T10:00:00.000Z", guests: 1 }).success).toBe(false);
    expect(bookingSchema.safeParse({ spaceId: "abc", unit: "DAY", quantity: 1, startAt: "tomorrow", guests: 1 }).success).toBe(false);
  });
});

describe("reviewSchema", () => {
  it("bounds the rating and requires a real comment", () => {
    expect(reviewSchema.safeParse({ rating: 6, comment: "Great place to work from" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: 5, comment: "ok" }).success).toBe(false);
    expect(reviewSchema.safeParse({ rating: 5, comment: "Great place to work from" }).success).toBe(true);
  });
});

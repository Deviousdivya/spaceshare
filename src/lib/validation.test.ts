import { describe, expect, it } from "vitest";
import { bookingSchema, profileSchema, reviewSchema, signupSchema, spaceSchema } from "./validation";

const validSpace = {
  title: "Bright boardroom in Midtown",
  description: "A bright, quiet meeting room with a large display, fast Wi-Fi and plenty of natural light.",
  category: "MEETING_ROOM",
  address: "14, MG Road, Indiranagar",
  city: "Bengaluru",
  region: "Karnataka",
  pincode: "560038",
  country: "IN",
  lat: "12.97",
  lng: "77.64",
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
    expect(r.country).toBe("IN");
    expect(r.pincode).toBe("560038");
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
  it("rejects out-of-range coordinates and locations outside India", () => {
    expect(spaceSchema.safeParse({ ...validSpace, lat: "95" }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, lng: "-181" }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, lat: "40.7", lng: "-74.0" }).success).toBe(false);
  });
  it("validates Indian PIN codes and states", () => {
    expect(spaceSchema.safeParse({ ...validSpace, pincode: "056038" }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, pincode: "5600" }).success).toBe(false);
    expect(spaceSchema.safeParse({ ...validSpace, region: "Texas" }).success).toBe(false);
  });
  it("enforces a ₹50 minimum price", () => {
    expect(spaceSchema.safeParse({ ...validSpace, hourlyRateCents: "20" }).success).toBe(false);
  });
});

describe("profileSchema", () => {
  it("accepts Indian mobile numbers and GSTINs", () => {
    const r = profileSchema.parse({ name: "Asha Rao", phone: "+91 98765 43210".replace(/ /g, ""), gstin: "29abcde1234f1z5" });
    expect(r.gstin).toBe("29ABCDE1234F1Z5");
    expect(profileSchema.safeParse({ name: "Asha Rao", phone: "12345" }).success).toBe(false);
    expect(profileSchema.safeParse({ name: "Asha Rao", gstin: "NOTAGSTIN" }).success).toBe(false);
    expect(profileSchema.parse({ name: "Asha Rao", phone: "", gstin: "" }).phone).toBeNull();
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

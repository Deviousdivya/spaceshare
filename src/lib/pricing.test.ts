import { describe, expect, it } from "vitest";
import { availableUnits, computeQuote } from "./pricing";
import { boundingBox, haversineKm } from "./geo";

const rates = { hourlyRateCents: 5000, dailyRateCents: 30000, monthlyRateCents: null };

describe("computeQuote", () => {
  it("charges renter fee on top and commission from the owner payout", () => {
    const q = computeQuote(rates, "HOUR", 3, "FREE");
    expect(q.subtotalCents).toBe(15000);
    expect(q.renterFeeCents).toBe(1200);
    expect(q.totalCents).toBe(16200);
    expect(q.ownerCommissionCents).toBe(1800);
    expect(q.ownerPayoutCents).toBe(13200);
  });
  it("gives premium owners a lower commission", () => {
    const q = computeQuote(rates, "DAY", 2, "PREMIUM");
    expect(q.ownerCommissionCents).toBe(3000);
    expect(q.ownerPayoutCents).toBe(57000);
  });
  it("platform revenue = renter fee + owner commission", () => {
    const q = computeQuote(rates, "HOUR", 7, "FREE");
    expect(q.totalCents - q.ownerPayoutCents).toBe(q.renterFeeCents + q.ownerCommissionCents);
  });
  it("rejects unsupported units and bad quantities", () => {
    expect(() => computeQuote(rates, "MONTH", 1, "FREE")).toThrow();
    expect(() => computeQuote(rates, "HOUR", 0, "FREE")).toThrow();
    expect(() => computeQuote(rates, "HOUR", 1.5, "FREE")).toThrow();
  });
  it("lists available units", () => {
    expect(availableUnits(rates)).toEqual(["HOUR", "DAY"]);
  });
});

describe("geo", () => {
  it("computes great-circle distance", () => {
    const nyc = { lat: 40.7128, lng: -74.006 };
    const bos = { lat: 42.3601, lng: -71.0589 };
    expect(haversineKm(nyc, bos)).toBeGreaterThan(300);
    expect(haversineKm(nyc, bos)).toBeLessThan(310);
    expect(haversineKm(nyc, nyc)).toBe(0);
  });
  it("bounding box contains points inside the radius", () => {
    const c = { lat: 40.7128, lng: -74.006 };
    const box = boundingBox(c, 25);
    expect(box.minLat).toBeLessThan(c.lat);
    expect(box.maxLng).toBeGreaterThan(c.lng);
  });
});

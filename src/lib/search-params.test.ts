import { describe, expect, it } from "vitest";
import { parseSearchParams } from "./search-params";

describe("parseSearchParams", () => {
  it("parses valid filters", () => {
    const p = parseSearchParams({ q: "kitchen", category: "KITCHEN", unit: "DAY", maxPrice: "300", capacity: "5", lat: "40.7", lng: "-74", sort: "price_asc", page: "2" });
    expect(p).toMatchObject({ q: "kitchen", category: "KITCHEN", unit: "DAY", maxPrice: 300, capacity: 5, lat: 40.7, lng: -74, sort: "price_asc", page: 2 });
  });
  it("drops unknown enums and non-numeric values", () => {
    const p = parseSearchParams({ category: "CASTLE", unit: "YEAR", sort: "random", maxPrice: "abc", lat: "NaN" });
    expect(p.category).toBeUndefined();
    expect(p.unit).toBeUndefined();
    expect(p.sort).toBeUndefined();
    expect(p.maxPrice).toBeUndefined();
    expect(p.lat).toBeUndefined();
  });
  it("takes the first value of repeated params and truncates long queries", () => {
    expect(parseSearchParams({ q: ["a", "b"] }).q).toBe("a");
    expect(parseSearchParams({ q: "x".repeat(500) }).q).toHaveLength(80);
  });
  it("reads the state, city and area of a location search", () => {
    const p = parseSearchParams({ state: "Uttar Pradesh", city: "Noida", area: "Sector 62" });
    expect(p).toMatchObject({ state: "Uttar Pradesh", city: "Noida", area: "Sector 62" });
    expect(parseSearchParams({ state: "Atlantis" }).state).toBeUndefined();
  });
});

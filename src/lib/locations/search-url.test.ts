import { describe, expect, it } from "vitest";
import { placeLabel, placeParams } from "./search-url";

const base = { state: "Uttar Pradesh", city: "Noida", count: 0 };

describe("placeParams", () => {
  it("narrows by city, then by area", () => {
    expect(placeParams({ ...base, type: "city", name: "Noida" })).toEqual({ state: "Uttar Pradesh", city: "Noida" });
    expect(placeParams({ ...base, type: "locality", name: "Sector 62" })).toMatchObject({ city: "Noida", area: "Sector 62" });
  });
  it("searches around a landmark", () => {
    const p = placeParams({ ...base, type: "landmark", name: "Film City", lat: 28.5, lng: 77.3 });
    expect(p).toMatchObject({ near: "Film City", lat: "28.5", lng: "77.3", radius: "8" });
    expect(p.city).toBeUndefined();
  });
});

describe("placeLabel", () => {
  it("shows the most specific place", () => {
    expect(placeLabel({ city: "Noida", area: "Sector 62" })).toBe("Sector 62, Noida");
    expect(placeLabel({ q: "kitchen" })).toBe("kitchen");
    expect(placeLabel({})).toBe("");
  });
});

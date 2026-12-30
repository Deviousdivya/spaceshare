import { describe, expect, it } from "vitest";
import { addressHasArea } from "./match-address";
import { suggestPlaces } from "./suggest";

const listings = [
  { city: "Noida", region: "Uttar Pradesh", address: "12, Sector 62" },
  { city: "Noida", region: "Uttar Pradesh", address: "40, Sector 18" },
];

describe("suggestPlaces", () => {
  it("offers Noida and its sectors from a single letter", () => {
    const out = suggestPlaces({ q: "n", state: "Uttar Pradesh", listings });
    expect(out[0]).toMatchObject({ type: "city", name: "Noida", count: 2 });
    expect(out.some((s) => s.type === "locality" && s.name === "Sector 62" && s.count === 1)).toBe(true);
  });
  it("stays inside the chosen state", () => {
    const out = suggestPlaces({ q: "n", state: "Maharashtra" });
    expect(out.length).toBeGreaterThan(0);
    expect(out.every((s) => s.state === "Maharashtra")).toBe(true);
  });
  it("understands old city names", () => {
    expect(suggestPlaces({ q: "bangalore" })[0]).toMatchObject({ name: "Bengaluru", state: "Karnataka" });
    expect(suggestPlaces({ q: "gurga" })[0].name).toBe("Gurugram");
  });
  it("accepts a city and area typed together", () => {
    const out = suggestPlaces({ q: "noida sector 6", state: "Uttar Pradesh" });
    expect(out.map((s) => s.name)).toContain("Sector 62");
  });
  it("lists popular cities before anything is typed", () => {
    const out = suggestPlaces({ state: "Uttar Pradesh", listings });
    expect(out[0].name).toBe("Noida");
    expect(out.every((s) => s.type === "city")).toBe(true);
  });
  it("returns nothing for gibberish", () => {
    expect(suggestPlaces({ q: "zzzzqqq" })).toEqual([]);
  });
});

describe("addressHasArea", () => {
  it("matches whole words only", () => {
    expect(addressHasArea("40, Sector 18", "Sector 1")).toBe(false);
    expect(addressHasArea("40, Sector 18", "sector 18")).toBe(true);
  });
});

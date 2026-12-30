import { describe, expect, it } from "vitest";
import { addRecentPlace } from "./recent-places";

const city = (name: string) => ({ type: "city" as const, name, city: name, state: "Uttar Pradesh", count: 0 });

describe("addRecentPlace", () => {
  it("puts the newest first without duplicates", () => {
    expect(addRecentPlace([city("Agra"), city("Noida")], city("Noida")).map((s) => s.name)).toEqual(["Noida", "Agra"]);
  });
  it("keeps only the last four", () => {
    const full = ["A", "B", "C", "D"].map(city);
    expect(addRecentPlace(full, city("E")).map((s) => s.name)).toEqual(["E", "A", "B", "C"]);
  });
});

import { describe, expect, it } from "vitest";
import { parseRecent, pushRecent, type RecentSpace } from "./recent";

const space = (slug: string): RecentSpace => ({ slug, title: slug.toUpperCase(), city: "Pune", image: `/${slug}.jpg`, price: "₹500" });

describe("recently viewed", () => {
  it("puts the newest space first and removes duplicates", () => {
    const list = pushRecent([space("a"), space("b")], space("b"));
    expect(list.map((s) => s.slug)).toEqual(["b", "a"]);
  });

  it("caps the list length", () => {
    const list = pushRecent(["a", "b", "c"].map(space), space("d"), 3);
    expect(list.map((s) => s.slug)).toEqual(["d", "a", "b"]);
  });

  it("ignores missing, malformed or wrongly shaped storage", () => {
    expect(parseRecent(null)).toEqual([]);
    expect(parseRecent("{nope")).toEqual([]);
    expect(parseRecent('{"slug":"a"}')).toEqual([]);
    expect(parseRecent(JSON.stringify([space("a"), { slug: 1 }, null]))).toEqual([space("a")]);
  });
});

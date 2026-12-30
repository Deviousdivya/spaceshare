import { describe, expect, it } from "vitest";
import { highlightParts, matchRank, normalize } from "./text";

describe("normalize", () => {
  it("ignores case, accents and punctuation", () => {
    expect(normalize("  T. Nagar ")).toBe("t nagar");
    expect(normalize("Bāndra-Kurla")).toBe("bandra kurla");
  });
});

describe("matchRank", () => {
  it("ranks exact, prefix, word and inner matches", () => {
    expect(matchRank("noida", "noida")).toBe(0);
    expect(matchRank("noida", "n")).toBe(1);
    expect(matchRank("greater noida", "noi")).toBe(2);
    expect(matchRank("greater noida", "ater")).toBe(3);
  });
  it("skips short inner matches and empty queries", () => {
    expect(matchRank("noida", "oi")).toBeNull();
    expect(matchRank("noida", "")).toBeNull();
  });
});

describe("highlightParts", () => {
  it("splits around the match", () => {
    expect(highlightParts("Greater Noida", "noi")).toEqual(["Greater ", "Noi", "da"]);
    expect(highlightParts("Pune", "zz")).toEqual(["Pune", "", ""]);
  });
});

import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("/spaces/abc?x=1")).toBe("/spaces/abc?x=1");
  });
  it("rejects other origins", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "", null]) {
      expect(safeNext(bad)).toBe("/dashboard");
    }
  });
});

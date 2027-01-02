import { describe, expect, it } from "vitest";
import { isDateKey, isMonthKey } from "./date-keys";

describe("isDateKey", () => {
  it("accepts real days, including leap days", () => {
    expect(isDateKey("2028-02-29")).toBe(true);
  });
  it("rejects impossible or malformed days", () => {
    for (const bad of ["2027-02-29", "2027-13-01", "2027-1-1", "today"]) expect(isDateKey(bad)).toBe(false);
  });
});

describe("isMonthKey", () => {
  it("allows only months 01 to 12", () => {
    expect(isMonthKey("2027-12")).toBe(true);
    expect(isMonthKey("2027-00")).toBe(false);
    expect(isMonthKey("2027-13")).toBe(false);
  });
});

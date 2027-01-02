import { describe, expect, it } from "vitest";
import { formatInstant, formatMoney, formatVenueDate, formatVenueDateTime, minutesToLabel, slugify, toDateKey, parseDateKey } from "./utils";

describe("formatMoney", () => {
  it("formats paise as rupees with Indian digit grouping", () => {
    expect(formatMoney(12345600)).toBe("₹1,23,456");
  });
  it("shows paise only when there are any", () => {
    expect(formatMoney(50000)).toBe("₹500");
    expect(formatMoney(50050)).toBe("₹500.50");
  });
});

describe("minutesToLabel", () => {
  it("renders 12-hour clock labels", () => {
    expect(minutesToLabel(0)).toBe("12 AM");
    expect(minutesToLabel(9 * 60 + 30)).toBe("9:30 AM");
    expect(minutesToLabel(12 * 60)).toBe("12 PM");
    expect(minutesToLabel(18 * 60)).toBe("6 PM");
  });
  it("wraps times after midnight", () => {
    expect(minutesToLabel(26 * 60)).toBe("2 AM");
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Cloud Kitchen — Koramangala!")).toBe("cloud-kitchen-koramangala");
  });
  it("strips accents and trims separators", () => {
    expect(slugify("  Café  Déjà vu  ")).toBe("cafe-deja-vu");
  });
  it("caps the length", () => {
    expect(slugify("a".repeat(200)).length).toBe(70);
  });
});

describe("venue dates", () => {
  const date = new Date("2026-12-30T10:00:00.000Z");
  it("labels clock readings as IST without shifting them", () => {
    expect(formatVenueDateTime(date)).toContain("10:00");
    expect(formatVenueDateTime(date).endsWith("IST")).toBe(true);
  });
  it("omits the IST label for date-only output", () => {
    expect(formatVenueDate(date)).not.toContain("IST");
  });
});

describe("date keys", () => {
  it("round-trips a calendar day", () => {
    expect(toDateKey(parseDateKey("2026-12-30"))).toBe("2026-12-30");
  });
});

describe("formatInstant", () => {
  it("converts to Indian time and labels it once", () => {
    const out = formatInstant(new Date("2026-12-30T10:00:00.000Z"));
    expect(out).toContain("3:30");
    expect(out.endsWith("IST")).toBe(true);
    expect(out).not.toContain("UTC");
  });
});

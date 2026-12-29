import { describe, expect, it } from "vitest";
import { bookingToIcs, escapeIcsText, foldLine, icsUtc, venueToInstant } from "./ics";

const booking = {
  code: "SS-ABCD2345",
  title: "Studio, Indiranagar; loft",
  address: "12 CMH Road",
  city: "Bengaluru",
  region: "Karnataka",
  startAt: new Date("2026-12-30T10:00:00.000Z"),
  endAt: new Date("2026-12-30T12:30:00.000Z"),
  url: "https://example.com/bookings/SS-ABCD2345",
};

describe("ics", () => {
  it("formats UTC timestamps", () => {
    expect(icsUtc(new Date("2026-01-02T03:04:05Z"))).toBe("20260102T030405Z");
  });

  it("converts venue wall-clock time to the real instant", () => {
    expect(venueToInstant(new Date("2026-12-30T10:00:00Z")).toISOString()).toBe("2026-12-30T04:30:00.000Z");
  });

  it("escapes reserved characters", () => {
    expect(escapeIcsText("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });

  it("folds long lines at 75 octets", () => {
    const folded = foldLine(`SUMMARY:${"x".repeat(200)}`);
    for (const part of folded.split("\r\n")) expect(new TextEncoder().encode(part).length).toBeLessThanOrEqual(75);
    expect(folded.replace(/\r\n /g, "")).toBe(`SUMMARY:${"x".repeat(200)}`);
  });

  it("builds a calendar with CRLF endings and the booking times", () => {
    const ics = bookingToIcs(booking, new Date("2026-12-29T00:00:00Z"));
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261230T043000Z");
    expect(ics).toContain("DTEND:20261230T070000Z");
    expect(ics).toContain("UID:SS-ABCD2345@spaceshare");
    expect(ics).toContain("SUMMARY:SpaceShare: Studio\\, Indiranagar\\; loft");
  });
});

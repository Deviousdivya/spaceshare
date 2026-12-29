import { describe, expect, it } from "vitest";
import { openStatus } from "./open-now";

// 2026-12-30 is a Wednesday. IST = UTC + 5:30, so 04:30Z is 10:00 IST.
const wed = (hh: number, mm = 0) => new Date(Date.UTC(2026, 11, 30, hh, mm) );
const weekdays = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, openMinute: 9 * 60, closeMinute: 18 * 60 }));

describe("openStatus", () => {
  it("is open during opening hours in IST", () => {
    expect(openStatus(weekdays, wed(4, 30))).toEqual({ open: true, label: "Open now · closes 6 PM" });
  });

  it("is closed before opening and says when it opens", () => {
    expect(openStatus(weekdays, wed(0, 0))).toEqual({ open: false, label: "Closed · opens today at 9 AM" });
  });

  it("points at the next open day after closing", () => {
    expect(openStatus(weekdays, wed(14, 0))).toEqual({ open: false, label: "Closed · opens tomorrow at 9 AM" });
  });

  it("skips closed days", () => {
    const friday = new Date(Date.UTC(2026, 11, 25, 14, 0));
    expect(openStatus(weekdays, friday).label).toBe("Closed · opens Mon at 9 AM");
  });

  it("treats a close time past midnight as open into the next morning", () => {
    const lateNight = [{ weekday: 3, openMinute: 18 * 60, closeMinute: 26 * 60 }];
    // Thursday 01:00 IST is Wednesday 19:30Z.
    expect(openStatus(lateNight, new Date(Date.UTC(2026, 11, 30, 19, 30))).open).toBe(true);
    expect(openStatus(lateNight, new Date(Date.UTC(2026, 11, 30, 21, 0))).open).toBe(false);
  });

  it("reports missing hours", () => {
    expect(openStatus([], wed(5))).toEqual({ open: false, label: "Hours not set" });
  });
});

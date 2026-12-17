import { describe, expect, it } from "vitest";
import { addMonthsUTC, computeRange, hourlySlots, monthStatus, validateBooking, type Schedule } from "./booking-rules";

const weekdays = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, openMinute: 9 * 60, closeMinute: 18 * 60 }));
const schedule = (over: Partial<Schedule> = {}): Schedule => ({
  rules: weekdays,
  blockedDateKeys: [],
  busy: [],
  minHours: 2,
  ...over,
});
// Monday 2030-01-07, well in the future relative to any "now" below
const NOW = new Date("2029-12-30T00:00:00Z");
const at = (iso: string) => new Date(iso);

describe("computeRange", () => {
  it("handles hourly, daily and monthly units", () => {
    expect(computeRange("HOUR", at("2030-01-07T10:00:00Z"), 3).end.toISOString()).toBe("2030-01-07T13:00:00.000Z");
    expect(computeRange("DAY", at("2030-01-07T15:00:00Z"), 2)).toEqual({
      start: at("2030-01-07T00:00:00Z"),
      end: at("2030-01-09T00:00:00Z"),
    });
    expect(computeRange("MONTH", at("2030-01-31T00:00:00Z"), 1).end.toISOString()).toBe("2030-02-28T00:00:00.000Z");
  });
  it("clamps month arithmetic to month end", () => {
    expect(addMonthsUTC(at("2030-03-31T00:00:00Z"), 1).toISOString()).toBe("2030-04-30T00:00:00.000Z");
  });
});

describe("validateBooking", () => {
  const book = (iso: string, q: number, s = schedule()) =>
    validateBooking("HOUR", q, computeRange("HOUR", at(iso), q), s, NOW);

  it("accepts a valid hourly booking", () => {
    expect(book("2030-01-07T10:00:00Z", 2)).toBeNull();
  });
  it("enforces minimum hours", () => {
    expect(book("2030-01-07T10:00:00Z", 1)).toMatch(/Minimum/);
  });
  it("rejects closed days and out-of-hours requests", () => {
    expect(book("2030-01-06T10:00:00Z", 2)).toMatch(/closed/);
    expect(book("2030-01-07T08:00:00Z", 2)).toMatch(/opening hours/);
    expect(book("2030-01-07T17:00:00Z", 2)).toMatch(/opening hours/);
  });
  it("rejects overlaps but allows back-to-back bookings", () => {
    const busy = [{ start: at("2030-01-07T10:00:00Z"), end: at("2030-01-07T12:00:00Z") }];
    expect(book("2030-01-07T11:00:00Z", 2, schedule({ busy }))).toMatch(/already booked/);
    expect(book("2030-01-07T12:00:00Z", 2, schedule({ busy }))).toBeNull();
    expect(book("2030-01-07T08:00:00Z", 2, schedule({ busy }))).toMatch(/opening hours/);
  });
  it("rejects blocked dates and past times", () => {
    expect(book("2030-01-07T10:00:00Z", 2, schedule({ blockedDateKeys: ["2030-01-07"] }))).toMatch(/unavailable/);
    expect(validateBooking("HOUR", 2, computeRange("HOUR", at("2029-12-29T10:00:00Z"), 2), schedule(), NOW)).toMatch(/at least/);
  });
  it("validates multi-day bookings against blocked dates and busy ranges", () => {
    const r = computeRange("DAY", at("2030-01-07T00:00:00Z"), 3);
    expect(validateBooking("DAY", 3, r, schedule(), NOW)).toBeNull();
    expect(validateBooking("DAY", 3, r, schedule({ blockedDateKeys: ["2030-01-08"] }), NOW)).toMatch(/unavailable/);
    const busy = [{ start: at("2030-01-09T10:00:00Z"), end: at("2030-01-09T12:00:00Z") }];
    expect(validateBooking("DAY", 3, r, schedule({ busy }), NOW)).toMatch(/already booked/);
  });
});

describe("hourlySlots & monthStatus", () => {
  it("lists open hours and flags booked ones", () => {
    const busy = [{ start: at("2030-01-07T10:00:00Z"), end: at("2030-01-07T12:00:00Z") }];
    const slots = hourlySlots("2030-01-07", schedule({ busy }), NOW);
    expect(slots).toHaveLength(9);
    expect(slots.filter((s) => !s.available).map((s) => s.startMinute / 60)).toEqual([10, 11]);
  });
  it("returns no slots on closed days", () => {
    expect(hourlySlots("2030-01-06", schedule(), NOW)).toEqual([]);
  });
  it("summarises a month", () => {
    const m = monthStatus(2030, 0, schedule({ blockedDateKeys: ["2030-01-08"] }), NOW);
    expect(m["2030-01-07"]).toBe("open");
    expect(m["2030-01-06"]).toBe("closed");
    expect(m["2030-01-08"]).toBe("closed");
  });
});

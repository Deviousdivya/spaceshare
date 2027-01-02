import { describe, expect, it } from "vitest";
import { parseBookingView, splitBookings } from "./booking-tabs";

const now = new Date("2027-01-02T00:00:00.000Z");
const booking = (id: string, status: string, day: string) => ({ id, status, startAt: new Date(`${day}T09:00:00Z`), endAt: new Date(`${day}T11:00:00Z`) });

describe("splitBookings", () => {
  it("puts live future bookings first, soonest at the top", () => {
    const { upcoming, past } = splitBookings([booking("b", "CONFIRMED", "2027-02-01"), booking("a", "PENDING_PAYMENT", "2027-01-05"), booking("old", "CONFIRMED", "2026-12-01"), booking("x", "CANCELLED", "2027-03-01")], now);
    expect(upcoming.map((b) => b.id)).toEqual(["a", "b"]);
    expect(past.map((b) => b.id)).toEqual(["old", "x"]);
  });
  it("falls back to the upcoming tab", () => {
    expect(parseBookingView("past")).toBe("past");
    expect(parseBookingView("nonsense")).toBe("upcoming");
  });
});

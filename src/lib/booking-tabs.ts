export type BookingView = "upcoming" | "past";

export const parseBookingView = (value: unknown): BookingView => (value === "past" ? "past" : "upcoming");

/** Upcoming means still live: not yet ended, and neither cancelled nor expired. */
export function isUpcoming(b: { status: string; endAt: Date }, now = new Date()) {
  return (b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT") && b.endAt > now;
}

/** Splits bookings into the two tabs; upcoming ones are listed soonest first. */
export function splitBookings<T extends { status: string; startAt: Date; endAt: Date }>(bookings: T[], now = new Date()) {
  const upcoming = bookings.filter((b) => isUpcoming(b, now)).sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const past = bookings.filter((b) => !isUpcoming(b, now));
  return { upcoming, past };
}

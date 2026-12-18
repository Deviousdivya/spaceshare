import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { BookingError, createBooking } from "@/lib/bookings";
import { startBookingCheckout } from "@/lib/payments";
import { bookingSchema } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { log } from "@/lib/logger";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please log in to book" }, { status: 401 });
  if (!rateLimit(`book:${user.id}`, 10, 60_000)) return NextResponse.json({ error: "Too many attempts, slow down" }, { status: 429 });

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });

  try {
    const booking = await createBooking({ ...parsed.data, renterId: user.id, startAt: new Date(parsed.data.startAt) });
    const checkout = await startBookingCheckout({
      id: booking.id,
      code: booking.code,
      totalCents: booking.totalCents,
      currency: booking.currency,
      renterId: user.id,
      spaceTitle: booking.space.title,
    });
    return NextResponse.json({ code: booking.code, url: checkout.url }, { status: 201 });
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: 409 });
    log.error("booking failed", e, { userId: user.id });
    return NextResponse.json({ error: "Something went wrong creating your booking" }, { status: 500 });
  }
}

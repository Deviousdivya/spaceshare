import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { activatePremium, confirmBookingPayment } from "@/lib/payments";
import { verifyCheckoutSignature } from "@/lib/razorpay";
import { log } from "@/lib/logger";

const body = z.object({
  kind: z.enum(["booking", "premium"]),
  code: z.string().optional(),
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
});

/** Called by the browser after Razorpay Checkout succeeds; the signature proves Razorpay (not the client) vouches for it. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const p = parsed.data;

  if (!verifyCheckoutSignature(p.razorpay_order_id, p.razorpay_payment_id, p.razorpay_signature)) {
    log.warn("razorpay signature mismatch", { userId: user.id, orderId: p.razorpay_order_id });
    return NextResponse.json({ error: "Payment verification failed" }, { status: 400 });
  }

  try {
    if (p.kind === "booking") {
      const booking = await db.booking.findUnique({ where: { code: p.code ?? "" } });
      const payment = booking ? await db.payment.findFirst({ where: { bookingId: booking.id, providerRef: { in: [p.razorpay_order_id, p.razorpay_payment_id] } } }) : null;
      if (!booking || booking.renterId !== user.id || !payment) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
      await confirmBookingPayment(booking.id, p.razorpay_payment_id);
      return NextResponse.json({ ok: true, redirect: `/bookings/${booking.code}?paid=1` });
    }
    const payment = await db.payment.findFirst({ where: { userId: user.id, kind: "SUBSCRIPTION", providerRef: { in: [p.razorpay_order_id, p.razorpay_payment_id] } } });
    if (!payment) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    await activatePremium(user.id, { provider: "razorpay", providerRef: p.razorpay_payment_id, orderId: p.razorpay_order_id });
    return NextResponse.json({ ok: true, redirect: "/dashboard/subscription?upgraded=1" });
  } catch (e) {
    log.error("payment confirmation failed", e, { userId: user.id });
    return NextResponse.json({ error: (e as Error).message }, { status: 409 });
  }
}

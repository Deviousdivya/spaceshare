import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { log } from "@/lib/logger";
import { activatePremium, confirmBookingPayment } from "@/lib/payments";
import { refundPayment, verifyWebhookSignature } from "@/lib/razorpay";

export const runtime = "nodejs";

type PaymentEntity = { id: string; order_id: string; amount: number; notes?: Record<string, string> };

/** Server-to-server confirmation: covers customers who close the tab after paying. */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: PaymentEntity } } };
  const entity = event.payload?.payment?.entity;
  if ((event.event === "payment.captured" || event.event === "order.paid") && entity?.order_id) {
    // The Payment row still holds the order id until the first confirmation replaces it with the payment id.
    const payment = await db.payment.findFirst({ where: { providerRef: entity.order_id, status: "PENDING" } });
    if (!payment) return NextResponse.json({ received: true, note: "already processed or unknown order" });

    try {
      if (payment.kind === "BOOKING" && payment.bookingId) await confirmBookingPayment(payment.bookingId, entity.id);
      else if (payment.kind === "SUBSCRIPTION") await activatePremium(payment.userId, { provider: "razorpay", providerRef: entity.id, orderId: entity.order_id });
    } catch (e) {
      // Paid after the hold expired or the slot was released: refund automatically instead of keeping the money.
      log.error("late payment, refunding", e, { orderId: entity.order_id, paymentId: entity.id });
      await refundPayment(entity.id, entity.amount, { reason: "booking_no_longer_available" }).catch((err) => log.error("auto-refund failed", err));
      await db.payment.update({ where: { id: payment.id }, data: { status: "REFUNDED", providerRef: entity.id } });
    }
  }
  return NextResponse.json({ received: true });
}

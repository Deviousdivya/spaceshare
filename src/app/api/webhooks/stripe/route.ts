import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { log } from "@/lib/logger";
import { activatePremium, cancelPremium, confirmBookingPayment, stripe } from "@/lib/payments";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "Stripe not configured" }, { status: 501 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(body, req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.metadata?.kind === "booking" && s.metadata.bookingId) {
        const pi = typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id;
        await confirmBookingPayment(s.metadata.bookingId, pi).catch(async (e) => {
          // Paid after the hold expired and slot was taken: refund automatically.
          log.error("late payment after hold expiry", e, { bookingId: s.metadata?.bookingId });
          if (pi) await stripe().refunds.create({ payment_intent: pi });
        });
      } else if (s.metadata?.kind === "premium" && s.metadata.userId) {
        const subId = typeof s.subscription === "string" ? s.subscription : s.subscription?.id;
        await activatePremium(s.metadata.userId, { provider: "stripe", providerRef: subId });
      }
      break;
    }
    case "checkout.session.expired": {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.metadata?.bookingId) await db.booking.updateMany({ where: { id: s.metadata.bookingId, status: "PENDING_PAYMENT" }, data: { status: "EXPIRED" } });
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      if (sub.metadata?.userId) {
        await cancelPremium(sub.metadata.userId);
        await db.subscription.updateMany({ where: { userId: sub.metadata.userId }, data: { plan: "FREE" } });
      }
      break;
    }
  }
  return NextResponse.json({ received: true });
}

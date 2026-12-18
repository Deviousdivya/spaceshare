import "server-only";
import Stripe from "stripe";
import { db } from "./db";
import { PREMIUM_PRICE_CENTS, siteUrl } from "./constants";
import { notifyBookingConfirmed } from "./notifications";

/**
 * Payment provider abstraction.
 *  - "stripe": real Stripe Checkout, used whenever STRIPE_SECRET_KEY is configured.
 *  - "sandbox": built-in test checkout (no real money moves), used otherwise so the whole
 *    flow stays exercisable in development and previews.
 */
export const paymentMode = () => (process.env.STRIPE_SECRET_KEY ? ("stripe" as const) : ("sandbox" as const));

let stripeClient: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe is not configured");
  return (stripeClient ??= new Stripe(process.env.STRIPE_SECRET_KEY));
}

type CheckoutResult = { url: string };

export async function startBookingCheckout(booking: {
  id: string;
  code: string;
  totalCents: number;
  currency: string;
  renterId: string;
  spaceTitle: string;
}): Promise<CheckoutResult> {
  if (paymentMode() === "sandbox") {
    await db.payment.create({
      data: {
        userId: booking.renterId,
        bookingId: booking.id,
        kind: "BOOKING",
        amountCents: booking.totalCents,
        currency: booking.currency,
        provider: "sandbox",
        providerRef: `sbx_${booking.code}`,
      },
    });
    return { url: `/checkout/${booking.code}` };
  }

  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    client_reference_id: booking.id,
    metadata: { kind: "booking", bookingId: booking.id },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: booking.currency.toLowerCase(),
          unit_amount: booking.totalCents,
          product_data: { name: `${booking.spaceTitle} (${booking.code})` },
        },
      },
    ],
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    success_url: `${siteUrl()}/bookings/${booking.code}?paid=1`,
    cancel_url: `${siteUrl()}/bookings/${booking.code}`,
  });
  await db.payment.create({
    data: {
      userId: booking.renterId,
      bookingId: booking.id,
      kind: "BOOKING",
      amountCents: booking.totalCents,
      currency: booking.currency,
      provider: "stripe",
      providerRef: session.id,
    },
  });
  return { url: session.url! };
}

/** Idempotent: safe to call from both the webhook and the sandbox checkout. */
export async function confirmBookingPayment(bookingId: string, providerRef?: string) {
  let newlyConfirmed = false;
  const result = await db.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new Error("Booking not found");
    if (booking.status === "CONFIRMED" || booking.status === "COMPLETED") return booking;
    newlyConfirmed = true;
    if (booking.status !== "PENDING_PAYMENT") throw new Error(`Booking is ${booking.status.toLowerCase()} and can no longer be paid`);

    await tx.payment.updateMany({
      where: { bookingId, kind: "BOOKING", status: "PENDING" },
      data: { status: "SUCCEEDED", ...(providerRef ? { providerRef } : {}) },
    });
    return tx.booking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED", paidAt: new Date(), expiresAt: null },
    });
  });
  if (newlyConfirmed) await notifyBookingConfirmed(bookingId).catch(() => undefined);
  return result;
}

export async function startPremiumCheckout(user: { id: string; email: string }): Promise<CheckoutResult> {
  if (paymentMode() === "sandbox" || !process.env.STRIPE_PREMIUM_PRICE_ID) {
    return { url: "/checkout/premium" };
  }
  const session = await stripe().checkout.sessions.create({
    mode: "subscription",
    client_reference_id: user.id,
    customer_email: user.email,
    metadata: { kind: "premium", userId: user.id },
    subscription_data: { metadata: { kind: "premium", userId: user.id } },
    line_items: [{ price: process.env.STRIPE_PREMIUM_PRICE_ID, quantity: 1 }],
    success_url: `${siteUrl()}/dashboard/subscription?upgraded=1`,
    cancel_url: `${siteUrl()}/dashboard/subscription`,
  });
  return { url: session.url! };
}

export async function activatePremium(userId: string, opts: { provider: string; providerRef?: string; periodEnd?: Date }) {
  const currentPeriodEnd = opts.periodEnd ?? new Date(Date.now() + 30 * 24 * 3600 * 1000);
  await db.$transaction([
    db.subscription.upsert({
      where: { userId },
      create: { userId, plan: "PREMIUM", status: "active", provider: opts.provider, providerRef: opts.providerRef, currentPeriodEnd },
      update: { plan: "PREMIUM", status: "active", provider: opts.provider, providerRef: opts.providerRef, currentPeriodEnd },
    }),
    db.payment.create({
      data: {
        userId,
        kind: "SUBSCRIPTION",
        status: "SUCCEEDED",
        amountCents: PREMIUM_PRICE_CENTS,
        provider: opts.provider,
        providerRef: opts.providerRef,
      },
    }),
  ]);
}

export async function cancelPremium(userId: string) {
  // Keep premium until the paid period ends; the plan check in planOf() handles expiry.
  await db.subscription.updateMany({ where: { userId }, data: { status: "canceled" } });
}

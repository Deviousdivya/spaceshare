import "server-only";
import { db } from "./db";
import { PREMIUM_PERIOD_DAYS, PREMIUM_PRICE_CENTS } from "./constants";
import { notifyBookingConfirmed } from "./notifications";
import { createOrder, razorpayConfigured } from "./razorpay";

/**
 * Payment provider abstraction.
 *  - "razorpay": real UPI / card / net banking payments, used whenever RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET are set.
 *  - "sandbox": built-in test checkout (no real money moves), used otherwise so the whole flow stays exercisable.
 */
export const paymentMode = () => (razorpayConfigured() ? ("razorpay" as const) : ("sandbox" as const));

export async function startBookingCheckout(booking: {
  id: string;
  code: string;
  totalCents: number;
  currency: string;
  renterId: string;
  spaceTitle: string;
}): Promise<{ url: string }> {
  const mode = paymentMode();
  const order = mode === "razorpay" ? await createOrder(booking.totalCents, booking.code, { kind: "booking", bookingId: booking.id, code: booking.code }) : null;
  await db.payment.create({
    data: {
      userId: booking.renterId,
      bookingId: booking.id,
      kind: "BOOKING",
      amountCents: booking.totalCents,
      currency: booking.currency,
      provider: mode,
      providerRef: order?.id ?? `sbx_${booking.code}`,
    },
  });
  return { url: `/checkout/${booking.code}` };
}

/** Marks the booking paid. Idempotent: safe to call from the checkout verifier, the webhook and the sandbox. */
export async function confirmBookingPayment(bookingId: string, providerPaymentId?: string) {
  let newlyConfirmed = false;
  const result = await db.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new Error("Booking not found");
    if (booking.status === "CONFIRMED" || booking.status === "COMPLETED") return booking;
    if (booking.status !== "PENDING_PAYMENT") throw new Error(`Booking is ${booking.status.toLowerCase()} and can no longer be paid`);
    newlyConfirmed = true;

    const pending = await tx.payment.findFirst({ where: { bookingId, kind: "BOOKING", status: "PENDING" }, orderBy: { createdAt: "desc" } });
    if (pending) {
      await tx.payment.update({
        where: { id: pending.id },
        // Keep the order id in `receipt-like` form by appending the payment id so refunds can find it.
        data: { status: "SUCCEEDED", ...(providerPaymentId ? { providerRef: providerPaymentId } : {}) },
      });
    }
    return tx.booking.update({ where: { id: bookingId }, data: { status: "CONFIRMED", paidAt: new Date(), expiresAt: null } });
  });
  if (newlyConfirmed) await notifyBookingConfirmed(bookingId).catch(() => undefined);
  return result;
}

/** Creates the Premium purchase (one Razorpay order, 30 days of Premium). Returns the order to render in checkout. */
export async function createPremiumOrder(user: { id: string }) {
  if (paymentMode() !== "razorpay") return null;
  const order = await createOrder(PREMIUM_PRICE_CENTS, `prem_${user.id.slice(-12)}_${Date.now().toString(36)}`, { kind: "premium", userId: user.id });
  await db.payment.create({
    data: { userId: user.id, kind: "SUBSCRIPTION", status: "PENDING", amountCents: PREMIUM_PRICE_CENTS, provider: "razorpay", providerRef: order.id },
  });
  return order;
}

export async function activatePremium(userId: string, opts: { provider: string; providerRef?: string; orderId?: string }) {
  const currentPeriodEnd = new Date(Date.now() + PREMIUM_PERIOD_DAYS * 24 * 3600 * 1000);
  await db.$transaction(async (tx) => {
    await tx.subscription.upsert({
      where: { userId },
      create: { userId, plan: "PREMIUM", status: "active", provider: opts.provider, providerRef: opts.providerRef, currentPeriodEnd },
      update: { plan: "PREMIUM", status: "active", provider: opts.provider, providerRef: opts.providerRef, currentPeriodEnd },
    });
    const pending = opts.orderId ? await tx.payment.findFirst({ where: { userId, providerRef: opts.orderId, status: "PENDING" } }) : null;
    if (pending) await tx.payment.update({ where: { id: pending.id }, data: { status: "SUCCEEDED", providerRef: opts.providerRef ?? pending.providerRef } });
    else if (!opts.orderId) {
      await tx.payment.create({ data: { userId, kind: "SUBSCRIPTION", status: "SUCCEEDED", amountCents: PREMIUM_PRICE_CENTS, provider: opts.provider, providerRef: opts.providerRef } });
    }
  });
}

export async function cancelPremium(userId: string) {
  // Premium stays active until the paid period ends; planOf() handles expiry. Purchases are one-off, so this stops renewal reminders.
  await db.subscription.updateMany({ where: { userId }, data: { status: "canceled" } });
}

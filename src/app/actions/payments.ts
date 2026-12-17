"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { activatePremium, cancelPremium, confirmBookingPayment, paymentMode, startPremiumCheckout } from "@/lib/payments";

/** Sandbox-only: completes a test payment. Never available when real Stripe is configured. */
export async function payBookingSandboxAction(code: string) {
  const user = await requireUser(`/checkout/${code}`);
  if (paymentMode() !== "sandbox") throw new Error("Sandbox payments are disabled");
  const booking = await db.booking.findUnique({ where: { code } });
  if (!booking || booking.renterId !== user.id) throw new Error("Booking not found");
  if (booking.status === "PENDING_PAYMENT" && booking.expiresAt && booking.expiresAt < new Date()) {
    await db.booking.update({ where: { id: booking.id }, data: { status: "EXPIRED" } });
    redirect(`/bookings/${code}`);
  }
  await confirmBookingPayment(booking.id, `sbx_${booking.code}`);
  redirect(`/bookings/${code}?paid=1`);
}

export async function startUpgradeAction() {
  const user = await requireUser("/dashboard/subscription");
  const { url } = await startPremiumCheckout(user);
  redirect(url);
}

export async function payPremiumSandboxAction() {
  const user = await requireUser("/dashboard/subscription");
  if (paymentMode() !== "sandbox") throw new Error("Sandbox payments are disabled");
  await activatePremium(user.id, { provider: "sandbox", providerRef: `sbx_premium_${user.id}` });
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/subscription?upgraded=1");
}

export async function cancelPremiumAction() {
  const user = await requireUser("/dashboard/subscription");
  await cancelPremium(user.id);
  revalidatePath("/dashboard/subscription");
}

"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { BookingError, cancelBooking } from "@/lib/bookings";
import { hashIp } from "@/lib/agreement";
import { recalcRating } from "@/lib/spaces";
import { reviewSchema } from "@/lib/validation";

export type ActionResult = { ok: boolean; message: string };

export async function cancelBookingAction(code: string): Promise<ActionResult> {
  const user = await requireUser(`/bookings/${code}`);
  const booking = await db.booking.findUnique({ where: { code }, select: { id: true } });
  if (!booking) return { ok: false, message: "Booking not found" };
  try {
    const refund = await cancelBooking(booking.id, user.id);
    revalidatePath(`/bookings/${code}`);
    return { ok: true, message: refund > 0 ? "Booking cancelled and refunded in full." : "Booking cancelled. It was inside the 24-hour window, so no refund applies." };
  } catch (e) {
    if (e instanceof BookingError) return { ok: false, message: e.message };
    throw e;
  }
}

export async function signAgreementAction(code: string, typedName: string): Promise<ActionResult> {
  const user = await requireUser(`/bookings/${code}`);
  const booking = await db.booking.findUnique({ where: { code }, include: { agreement: true, space: { select: { ownerId: true } } } });
  if (!booking?.agreement) return { ok: false, message: "Agreement not found" };
  if (booking.status === "CANCELLED" || booking.status === "EXPIRED") return { ok: false, message: "This booking is no longer active" };

  const role = booking.renterId === user.id ? "renter" : booking.space.ownerId === user.id ? "owner" : null;
  if (!role) return { ok: false, message: "Not allowed" };
  if (typedName.trim().toLowerCase() !== user.name.trim().toLowerCase()) return { ok: false, message: "Type your full name exactly as it appears on your account" };
  if (booking.agreement[`${role}SignedAt`]) return { ok: false, message: "You have already signed" };

  const h = await headers();
  const ipHash = hashIp(h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null);
  const other = role === "renter" ? booking.agreement.ownerSignedAt : booking.agreement.renterSignedAt;

  await db.agreement.update({
    where: { id: booking.agreement.id },
    data: {
      [`${role}SignedName`]: user.name,
      [`${role}SignedAt`]: new Date(),
      [`${role}SignedIpHash`]: ipHash,
      status: other ? "FULLY_SIGNED" : "PARTIALLY_SIGNED",
    },
  });
  revalidatePath(`/bookings/${code}`);
  return { ok: true, message: "Signed. Your signature has been recorded." };
}

export async function submitReviewAction(code: string, input: { rating: number; comment: string }): Promise<ActionResult> {
  const user = await requireUser(`/bookings/${code}`);
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const booking = await db.booking.findUnique({ where: { code }, include: { review: true } });
  if (!booking || booking.renterId !== user.id) return { ok: false, message: "Not allowed" };
  if (booking.status !== "COMPLETED" && !(booking.status === "CONFIRMED" && booking.endAt < new Date())) return { ok: false, message: "You can review once your booking has finished" };
  if (booking.review) return { ok: false, message: "You already reviewed this booking" };

  await db.review.create({ data: { bookingId: booking.id, spaceId: booking.spaceId, authorId: user.id, ...parsed.data } });
  await recalcRating(booking.spaceId);
  revalidatePath(`/bookings/${code}`);
  return { ok: true, message: "Thanks for your review!" };
}

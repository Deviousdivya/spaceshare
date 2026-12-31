import "server-only";
import { Prisma, type BookingUnit } from "@prisma/client";
import { db } from "./db";
import { buildAgreement } from "./agreement";
import { computeRange, validateBooking, type Schedule } from "./booking-rules";
import { computeQuote } from "./pricing";
import { PENDING_HOLD_MINUTES, UNIT_LABEL } from "./constants";
import { randomCode } from "./utils";
import { refundPayment } from "./razorpay";
import { notifyBookingCancelled, sendDueReminders } from "./notifications";

export class BookingError extends Error {}

const ACTIVE = ["PENDING_PAYMENT", "CONFIRMED", "COMPLETED"] as const;

/** Release holds whose payment window elapsed so the slot becomes bookable again. */
export async function expireStaleHolds(spaceId?: string) {
  const { count } = await db.booking.updateMany({
    where: { status: "PENDING_PAYMENT", expiresAt: { lt: new Date() }, ...(spaceId ? { spaceId } : {}) },
    data: { status: "EXPIRED" },
  });
  return count;
}

/** Load a space's opening rules, blocked dates and busy times around a period. */
export async function loadSchedule(spaceId: string, around: { start: Date; end: Date }, minHours: number): Promise<Schedule> {
  const [rules, blocked, busy] = await Promise.all([
    db.availabilityRule.findMany({ where: { spaceId } }),
    db.blockedDate.findMany({ where: { spaceId, date: { gte: startOfDay(around.start), lte: around.end } } }),
    db.booking.findMany({
      where: { spaceId, status: { in: [...ACTIVE] }, startAt: { lt: around.end }, endAt: { gt: around.start } },
      select: { startAt: true, endAt: true },
    }),
  ]);
  return {
    rules,
    blockedDateKeys: blocked.map((b) => b.date.toISOString().slice(0, 10)),
    busy: busy.map((b) => ({ start: b.startAt, end: b.endAt })),
    minHours,
  };
}

const startOfDay = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

export type CreateBookingInput = {
  spaceId: string;
  renterId: string;
  unit: BookingUnit;
  quantity: number;
  startAt: Date;
  guests: number;
  purpose?: string;
};

/** Create a booking after clearing expired holds on the space. */
export async function createBooking(input: CreateBookingInput) {
  await expireStaleHolds(input.spaceId);

  const space = await db.space.findUnique({
    where: { id: input.spaceId },
    include: { owner: { select: { id: true, name: true, subscription: true } } },
  });
  if (!space || space.status !== "PUBLISHED") throw new BookingError("This space is not available for booking");
  if (space.ownerId === input.renterId) throw new BookingError("You cannot book your own space");
  if (input.guests > space.capacity) throw new BookingError(`This space holds at most ${space.capacity} guests`);

  const renter = await db.user.findUnique({ where: { id: input.renterId }, select: { name: true } });
  if (!renter) throw new BookingError("Account not found");

  const range = computeRange(input.unit, input.startAt, input.quantity);
  const schedule = await loadSchedule(space.id, range, space.minHours);
  const problem = validateBooking(input.unit, input.quantity, range, schedule);
  if (problem) throw new BookingError(problem);

  const ownerPlan =
    space.owner.subscription?.plan === "PREMIUM" &&
    (!space.owner.subscription.currentPeriodEnd || space.owner.subscription.currentPeriodEnd > new Date())
      ? "PREMIUM"
      : "FREE";
  let quote;
  try {
    quote = computeQuote(space, input.unit, input.quantity, ownerPlan);
  } catch (e) {
    throw new BookingError((e as Error).message);
  }

  const code = randomCode("SS");
  const agreement = buildAgreement({
    code,
    spaceTitle: space.title,
    address: `${space.address}, ${space.city}, ${space.region}${space.pincode ? " " + space.pincode : ""}`,
    city: space.city,
    ownerName: space.owner.name,
    renterName: renter.name,
    startAt: range.start,
    endAt: range.end,
    unitLabel: input.quantity === 1 ? UNIT_LABEL[input.unit].singular : UNIT_LABEL[input.unit].plural,
    quantity: input.quantity,
    subtotalCents: quote.subtotalCents,
    currency: space.currency,
    guests: input.guests,
    purpose: input.purpose,
    rules: space.rules,
  });

  try {
    return await db.booking.create({
      data: {
        code,
        spaceId: space.id,
        renterId: input.renterId,
        unit: input.unit,
        quantity: input.quantity,
        startAt: range.start,
        endAt: range.end,
        guests: input.guests,
        purpose: input.purpose,
        subtotalCents: quote.subtotalCents,
        renterFeeCents: quote.renterFeeCents,
        renterGstCents: quote.renterGstCents,
        totalCents: quote.totalCents,
        ownerCommissionCents: quote.ownerCommissionCents,
        commissionGstCents: quote.commissionGstCents,
        ownerPayoutCents: quote.ownerPayoutCents,
        currency: space.currency,
        expiresAt: new Date(Date.now() + PENDING_HOLD_MINUTES * 60_000),
        agreement: { create: { content: agreement.content, contentHash: agreement.contentHash } },
      },
      include: { space: { select: { title: true } } },
    });
  } catch (e) {
    // The exclusion constraint is the final arbiter if two requests race past validation.
    if (isOverlapViolation(e)) throw new BookingError("That time was just booked by someone else");
    throw e;
  }
}

function isOverlapViolation(e: unknown) {
  const msg = e instanceof Error ? e.message : "";
  return (
    (e instanceof Prisma.PrismaClientKnownRequestError || e instanceof Prisma.PrismaClientUnknownRequestError) &&
    (msg.includes("booking_no_overlap") || msg.includes("23P01"))
  );
}

/** Full refund if cancelled more than 24h before start. Returns the refunded amount in cents. */
export async function cancelBooking(bookingId: string, actorId: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId }, include: { space: { select: { ownerId: true } } } });
  if (!booking) throw new BookingError("Booking not found");
  const isOwner = booking.space.ownerId === actorId;
  if (booking.renterId !== actorId && !isOwner) throw new BookingError("Not allowed");
  if (booking.status !== "CONFIRMED" && booking.status !== "PENDING_PAYMENT") throw new BookingError("This booking can no longer be cancelled");

  const wasPaid = booking.status === "CONFIRMED";
  const refund = wasPaid && (isOwner || booking.startAt.getTime() - Date.now() > 24 * 3600 * 1000) ? booking.totalCents : 0;

  const paid = refund > 0 ? await db.payment.findFirst({ where: { bookingId, kind: "BOOKING", status: "SUCCEEDED" } }) : null;
  if (paid?.provider === "razorpay" && paid.providerRef?.startsWith("pay_")) {
    await refundPayment(paid.providerRef, refund, { bookingId, reason: isOwner ? "host_cancelled" : "renter_cancelled" });
  }

  await db.$transaction(async (tx) => {
    await tx.booking.update({ where: { id: bookingId }, data: { status: "CANCELLED", cancelledAt: new Date() } });
    await tx.payment.updateMany({ where: { bookingId, status: "PENDING" }, data: { status: "FAILED" } });
    if (refund > 0) {
      await tx.payment.updateMany({ where: { bookingId, kind: "BOOKING", status: "SUCCEEDED" }, data: { status: "REFUNDED" } });
      await tx.payment.create({
        data: {
          userId: booking.renterId,
          bookingId,
          kind: "REFUND",
          status: "SUCCEEDED",
          amountCents: refund,
          currency: booking.currency,
          provider: paid?.provider ?? "sandbox",
          providerRef: paid?.providerRef,
        },
      });
    }
  });
  await notifyBookingCancelled(bookingId, refund).catch(() => undefined);
  return refund;
}

/** Housekeeping used by the cron endpoint. */
export async function runMaintenance() {
  const expired = await expireStaleHolds();
  const { count: completed } = await db.booking.updateMany({
    where: { status: "CONFIRMED", endAt: { lt: new Date() } },
    data: { status: "COMPLETED" },
  });
  const reminded = await sendDueReminders().catch(() => 0);
  return { expired, completed, reminded };
}

import "server-only";
import { db } from "./db";
import { sendEmail } from "./email";
import { layout } from "./email-templates";
import { siteUrl } from "./constants";
import { formatMoney, formatVenueDateTime } from "./utils";

async function load(bookingId: string) {
  return db.booking.findUnique({
    where: { id: bookingId },
    include: { space: { select: { title: true, address: true, city: true, owner: { select: { name: true, email: true } } } }, renter: { select: { name: true, email: true } } },
  });
}

export async function notifyBookingConfirmed(bookingId: string) {
  const b = await load(bookingId);
  if (!b) return;
  const url = `${siteUrl()}/bookings/${b.code}`;
  const when = `${formatVenueDateTime(b.startAt)} – ${formatVenueDateTime(b.endAt)}`;
  const renter = layout(`Booking confirmed: ${b.space.title}`, [`Hi ${b.renter.name}, your booking ${b.code} is confirmed.`, `When: ${when}`, `Where: ${b.space.address}, ${b.space.city}`, `Total paid: ${formatMoney(b.totalCents, b.currency)}`, "Please sign the rental agreement before your booking starts."], { label: "View booking & sign agreement", url });
  const host = layout(`New booking at ${b.space.title}`, [`Hi ${b.space.owner.name}, ${b.renter.name} booked your space (${b.code}).`, `When: ${when}`, `Your payout: ${formatMoney(b.ownerPayoutCents, b.currency)}`], { label: "Review booking", url });
  await Promise.all([
    sendEmail({ to: b.renter.email, subject: `Booking confirmed — ${b.space.title}`, ...renter }),
    sendEmail({ to: b.space.owner.email, subject: `New booking — ${b.space.title}`, ...host }),
  ]);
}

export async function notifyBookingCancelled(bookingId: string, refundCents: number) {
  const b = await load(bookingId);
  if (!b) return;
  const url = `${siteUrl()}/bookings/${b.code}`;
  const refundLine = refundCents > 0 ? `A refund of ${formatMoney(refundCents, b.currency)} has been issued.` : "No refund applies under the 24-hour cancellation policy.";
  const msg = (name: string) => layout(`Booking cancelled: ${b.space.title}`, [`Hi ${name}, booking ${b.code} for ${formatVenueDateTime(b.startAt)} was cancelled.`, refundLine], { label: "View booking", url });
  await Promise.all([
    sendEmail({ to: b.renter.email, subject: `Booking cancelled — ${b.space.title}`, ...msg(b.renter.name) }),
    sendEmail({ to: b.space.owner.email, subject: `Booking cancelled — ${b.space.title}`, ...msg(b.space.owner.name) }),
  ]);
}

export async function sendDueReminders(now = new Date()) {
  const due = await db.booking.findMany({
    where: { status: "CONFIRMED", reminderSentAt: null, startAt: { gt: now, lte: new Date(now.getTime() + 24 * 3600_000) } },
    include: { space: { select: { title: true, address: true, city: true } }, renter: { select: { name: true, email: true } } },
    take: 200,
  });
  for (const b of due) {
    const m = layout(`Reminder: ${b.space.title} tomorrow`, [`Hi ${b.renter.name}, your booking starts ${formatVenueDateTime(b.startAt)}.`, `Address: ${b.space.address}, ${b.space.city}`], { label: "View booking", url: `${siteUrl()}/bookings/${b.code}` });
    await sendEmail({ to: b.renter.email, subject: `Reminder — ${b.space.title}`, ...m });
    await db.booking.update({ where: { id: b.id }, data: { reminderSentAt: new Date() } });
  }
  return due.length;
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarPlus, CheckCircle2, FileText, Navigation, Printer } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { runMaintenance } from "@/lib/bookings";
import { formatInstant, formatMoney, formatVenueDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { CancelButton, ReviewForm, SignForm } from "@/components/booking-controls";
import { CopyButton } from "@/components/copy-button";
import { directionsUrl } from "@/lib/directions";

export const metadata: Metadata = { title: "Booking details", robots: { index: false, follow: false } };

export default async function BookingPage({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ paid?: string }> }) {
  const { code } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/bookings/${code}`);
  await runMaintenance();
  const b = await db.booking.findUnique({ where: { code }, include: { space: { include: { owner: { select: { id: true, name: true } } } }, agreement: true, review: true, renter: { select: { name: true } } } });
  if (!b || (b.renterId !== user.id && b.space.ownerId !== user.id)) notFound();

  const isRenter = b.renterId === user.id;
  const a = b.agreement;
  const mySigned = a && (isRenter ? a.renterSignedAt : a.ownerSignedAt);
  const active = b.status === "CONFIRMED" || b.status === "PENDING_PAYMENT";
  const finished = b.status === "COMPLETED" || (b.status === "CONFIRMED" && b.endAt < new Date());

  return (
    <div className="container-page max-w-4xl py-10">
      {sp.paid && b.status === "CONFIRMED" && <p role="status" className="mb-6 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800"><CheckCircle2 size={18} />Payment received — your booking is confirmed.</p>}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1 text-sm text-slate-500">Booking {b.code}<CopyButton value={b.code} label="Copy booking code" /></p>
          <h1 className="text-3xl font-bold">{b.space.title}</h1>
          <p className="mt-1 text-slate-600">{b.space.address}, {b.space.city}, {b.space.region}</p>
          {b.status === "CONFIRMED" && <a href={directionsUrl(b.space.lat, b.space.lng)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 print:hidden"><Navigation size={14} aria-hidden />Get directions</a>}
        </div>
        <StatusBadge status={b.status} />
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-3 text-base font-semibold">Schedule</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Starts</dt><dd className="font-medium">{formatVenueDateTime(b.startAt)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Ends</dt><dd className="font-medium">{formatVenueDateTime(b.endAt)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Guests</dt><dd className="font-medium">{b.guests}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">{isRenter ? "Host" : "Renter"}</dt><dd className="font-medium">{isRenter ? b.space.owner.name : b.renter.name}</dd></div>
          </dl>
          {(b.status === "CONFIRMED" || b.status === "COMPLETED") && <a href={`/api/bookings/${b.code}/calendar`} className="btn-secondary mt-4 w-full"><CalendarPlus size={16} aria-hidden />Add to calendar</a>}
          <p className="mt-3 text-xs text-slate-400">Times are venue local time.</p>
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-base font-semibold">{isRenter ? "Payment" : "Payout"}</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Rental</dt><dd>{formatMoney(b.subtotalCents, b.currency)}</dd></div>
            {isRenter ? (
              <>
                <div className="flex justify-between"><dt className="text-slate-500">Service fee</dt><dd>{formatMoney(b.renterFeeCents, b.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">GST on service fee</dt><dd>{formatMoney(b.renterGstCents, b.currency)}</dd></div>
                <div className="flex justify-between border-t pt-2 text-base font-bold text-ink"><dt>Total</dt><dd>{formatMoney(b.totalCents, b.currency)}</dd></div>
              </>
            ) : (
              <>
                <div className="flex justify-between"><dt className="text-slate-500">Platform commission</dt><dd>−{formatMoney(b.ownerCommissionCents, b.currency)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-500">GST on commission</dt><dd>−{formatMoney(b.commissionGstCents, b.currency)}</dd></div>
                <div className="flex justify-between border-t pt-2 text-base font-bold text-ink"><dt>Your payout</dt><dd>{formatMoney(b.ownerPayoutCents, b.currency)}</dd></div>
              </>
            )}
          </dl>
          {isRenter && b.paidAt && <Link href={`/invoices/${b.code}`} className="btn-secondary mt-4 w-full">View GST invoice</Link>}
          {isRenter && b.status === "PENDING_PAYMENT" && <Link href={`/checkout/${b.code}`} className="btn-primary mt-4 w-full">Complete payment</Link>}
        </section>
      </div>

      {a && b.status !== "EXPIRED" && (
        <section className="card mt-6 p-5" aria-labelledby="agr">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="agr" className="flex items-center gap-2 text-base font-semibold"><FileText size={18} className="text-brand-600" />Rental agreement</h2>
            <Link href={`/agreements/${b.code}`} className="btn-secondary !py-1.5"><Printer size={14} />Printable copy</Link>
          </div>
          <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-sm leading-relaxed text-slate-700">{a.content}</pre>
          <p className="mt-2 break-all text-xs text-slate-400">SHA-256: {a.contentHash}</p>
          <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <li className="rounded-lg bg-slate-50 p-3">Renter: {a.renterSignedAt ? <><strong>{a.renterSignedName}</strong> <span className="text-slate-500">signed {formatInstant(a.renterSignedAt)}</span></> : <span className="text-amber-700">awaiting signature</span>}</li>
            <li className="rounded-lg bg-slate-50 p-3">Owner: {a.ownerSignedAt ? <><strong>{a.ownerSignedName}</strong> <span className="text-slate-500">signed {formatInstant(a.ownerSignedAt)}</span></> : <span className="text-amber-700">awaiting signature</span>}</li>
          </ul>
          {!mySigned && active && <div className="mt-5 border-t pt-5"><SignForm code={b.code} expected={user.name} /></div>}
        </section>
      )}

      {isRenter && finished && !b.review && <section className="card mt-6 p-5"><h2 className="mb-3 text-base font-semibold">Leave a review</h2><ReviewForm code={b.code} /></section>}
      {b.review && <p className="mt-6 text-sm text-slate-600">You rated this space {b.review.rating}/5.</p>}

      {active && (
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <CancelButton code={b.code} label={isRenter ? "Cancel booking" : "Cancel & refund renter"} />
          <p className="text-xs text-slate-500">Renters get a full refund when cancelling more than 24 hours before start. Hosts cancelling always refund in full.</p>
        </div>
      )}
    </div>
  );
}

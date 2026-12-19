import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { paymentMode } from "@/lib/payments";
import { formatMoney, formatVenueDateTime } from "@/lib/utils";
import { payBookingSandboxAction } from "@/app/actions/payments";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await requireUser(`/checkout/${code}`);
  const b = await db.booking.findUnique({ where: { code }, include: { space: { select: { title: true } } } });
  if (!b || b.renterId !== user.id) notFound();
  if (b.status !== "PENDING_PAYMENT" || paymentMode() !== "sandbox") redirect(`/bookings/${code}`);

  return (
    <div className="container-page grid place-items-center py-14">
      <div className="card w-full max-w-lg p-8">
        <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><strong>Test mode.</strong> No real money is charged. Add Stripe keys to take live payments.</p>
        <h1 className="text-2xl font-bold">Checkout</h1>
        <p className="mt-1 text-sm text-slate-600">{b.space.title}</p>
        <dl className="my-6 space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">When</dt><dd>{formatVenueDateTime(b.startAt)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Rental</dt><dd>{formatMoney(b.subtotalCents, b.currency)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Service fee</dt><dd>{formatMoney(b.renterFeeCents, b.currency)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">GST on service fee (18%)</dt><dd>{formatMoney(b.renterGstCents, b.currency)}</dd></div>
          <div className="flex justify-between border-t pt-3 text-lg font-bold text-ink"><dt>Total due</dt><dd>{formatMoney(b.totalCents, b.currency)}</dd></div>
        </dl>
        <form action={payBookingSandboxAction.bind(null, code)}>
          <button className="btn-primary w-full">Pay {formatMoney(b.totalCents, b.currency)} (test)</button>
        </form>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck size={14} />Your slot is held until {b.expiresAt ? formatVenueDateTime(new Date(b.expiresAt.getTime()), { timeZone: undefined }) : "—"}</p>
      </div>
    </div>
  );
}

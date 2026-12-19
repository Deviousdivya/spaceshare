import { Check, Crown } from "lucide-react";
import { db } from "@/lib/db";
import { planOf, requireUser } from "@/lib/auth";
import { COMMISSION_RATE, FREE_PLAN_MAX_LISTINGS, PREMIUM_PRICE_CENTS } from "@/lib/constants";
import { formatMoney, formatVenueDate } from "@/lib/utils";
import { cancelPremiumAction, startUpgradeAction } from "@/app/actions/payments";

export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<{ upgraded?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/dashboard/subscription");
  const plan = planOf(user);
  const [sub, payments] = await Promise.all([
    db.subscription.findUnique({ where: { userId: user.id } }),
    db.payment.findMany({ where: { userId: user.id, status: { in: ["SUCCEEDED", "REFUNDED"] } }, orderBy: { createdAt: "desc" }, take: 15, include: { booking: { select: { code: true } } } }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Subscription &amp; payments</h1>
      {sp.upgraded && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Welcome to Premium! Your new commission rate applies to all new bookings.</p>}

      <div className="grid gap-5 md:grid-cols-2">
        <div className={`card p-6 ${plan === "FREE" ? "ring-2 ring-brand-500" : ""}`}>
          <h2 className="text-lg font-semibold">Free</h2>
          <p className="mt-1 text-3xl font-bold text-ink">₹0</p>
          <ul className="mt-4 space-y-2 text-sm">{[`Up to ${FREE_PLAN_MAX_LISTINGS} listings`, `${COMMISSION_RATE.FREE * 100}% commission per booking`, "Standard search placement"].map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand-600" />{f}</li>)}</ul>
          {plan === "FREE" && <p className="mt-4 text-sm font-semibold text-brand-700">Your current plan</p>}
        </div>
        <div className={`card p-6 ${plan === "PREMIUM" ? "ring-2 ring-amber-400" : ""}`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Crown size={18} className="text-amber-500" />Premium</h2>
          <p className="mt-1 text-3xl font-bold text-ink">{formatMoney(PREMIUM_PRICE_CENTS)}<span className="text-base font-normal text-slate-500">/month + GST</span></p>
          <ul className="mt-4 space-y-2 text-sm">{["Unlimited listings", `${COMMISSION_RATE.PREMIUM * 100}% commission per booking`, "Featured badge & priority in search"].map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand-600" />{f}</li>)}</ul>
          {plan === "FREE" ? (
            <form action={startUpgradeAction} className="mt-5"><button className="btn-primary w-full">Upgrade to Premium</button></form>
          ) : (
            <div className="mt-5 space-y-2 text-sm">
              <p className="font-semibold text-amber-800">Your current plan{sub?.currentPeriodEnd && <span className="font-normal text-slate-500"> · {sub.status === "canceled" ? "ends" : "renews"} {formatVenueDate(sub.currentPeriodEnd)}</span>}</p>
              {sub?.status !== "canceled" && <form action={cancelPremiumAction}><button className="btn-danger">Cancel renewal</button></form>}
            </div>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Payment history</h2>
        {payments.length === 0 ? <p className="text-sm text-slate-500">No payments yet.</p> : (
          <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Amount</th></tr></thead>
            <tbody>{payments.map((p) => <tr key={p.id} className="border-b last:border-0"><td className="px-4 py-3">{formatVenueDate(p.createdAt)}</td><td className="px-4 py-3 capitalize">{p.kind.toLowerCase()}</td><td className="px-4 py-3 text-slate-500">{p.booking?.code ?? "Premium"}</td><td className="px-4 py-3 capitalize">{p.status.toLowerCase()}</td><td className="px-4 py-3 text-right font-medium">{p.kind === "REFUND" ? "−" : ""}{formatMoney(p.amountCents, p.currency)}</td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}

import Link from "next/link";
import { db } from "@/lib/db";
import { planOf, requireUser } from "@/lib/auth";
import { runMaintenance } from "@/lib/bookings";
import { formatMoney } from "@/lib/utils";
import { BookingRow } from "@/components/booking-row";

export default async function DashboardHome() {
  const user = await requireUser("/dashboard");
  await runMaintenance();
  const now = new Date();
  const [trips, hosting, earnings, listings, recentEarnings] = await Promise.all([
    db.booking.findMany({ where: { renterId: user.id, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] }, endAt: { gt: now } }, orderBy: { startAt: "asc" }, take: 3, include: { space: { select: { title: true, category: true, city: true } } } }),
    db.booking.findMany({ where: { space: { ownerId: user.id }, status: "CONFIRMED", endAt: { gt: now } }, orderBy: { startAt: "asc" }, take: 3, include: { space: { select: { title: true, category: true, city: true } }, renter: { select: { name: true } } } }),
    db.booking.aggregate({ where: { space: { ownerId: user.id }, status: { in: ["CONFIRMED", "COMPLETED"] } }, _sum: { ownerPayoutCents: true }, _count: true }),
    db.space.count({ where: { ownerId: user.id } }),
    db.booking.findMany({ where: { space: { ownerId: user.id }, status: { in: ["CONFIRMED", "COMPLETED"] }, paidAt: { gte: new Date(now.getTime() - 180 * 86400000) } }, select: { paidAt: true, ownerPayoutCents: true } }),
  ]);

  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i), 1));
    return { key: d.toISOString().slice(0, 7), label: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }), cents: 0 };
  });
  for (const b of recentEarnings) { const m = months.find((x) => x.key === b.paidAt?.toISOString().slice(0, 7)); if (m) m.cents += b.ownerPayoutCents; }
  const max = Math.max(...months.map((m) => m.cents), 1);
  const plan = planOf(user);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold">Hi {user.name.split(" ")[0]} 👋</h1>
        <p className="text-sm text-slate-600">Your plan: <strong>{plan === "PREMIUM" ? "Premium" : "Free"}</strong>{plan === "FREE" && <> · <Link className="font-semibold text-brand-700" href="/dashboard/subscription">Upgrade for 5% commission</Link></>}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { l: "Lifetime earnings", v: formatMoney(earnings._sum.ownerPayoutCents ?? 0) },
          { l: "Paid bookings hosted", v: String(earnings._count) },
          { l: "Active listings", v: String(listings) },
        ].map((s) => (
          <div key={s.l} className="card p-5"><p className="text-sm text-slate-500">{s.l}</p><p className="mt-1 text-3xl font-bold text-ink">{s.v}</p></div>
        ))}
      </div>

      <section aria-labelledby="chart" className="card p-5">
        <h2 id="chart" className="mb-4 text-base font-semibold">Earnings, last 6 months</h2>
        <div className="flex h-40 items-end gap-3" role="img" aria-label="Monthly earnings bar chart">
          {months.map((m) => (
            <div key={m.key} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs text-slate-500">{m.cents ? formatMoney(m.cents) : ""}</span>
              <div className="w-full rounded-t-lg bg-brand-500" style={{ height: `${Math.max((m.cents / max) * 100, m.cents ? 6 : 2)}%`, opacity: m.cents ? 1 : 0.25 }} />
              <span className="text-xs text-slate-500">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Upcoming trips</h2><Link className="text-sm font-semibold text-brand-700" href="/dashboard/trips">All bookings</Link></div>
        {trips.length ? <ul className="space-y-3">{trips.map((b) => <BookingRow key={b.id} b={b} />)}</ul> : <p className="card p-6 text-sm text-slate-500">Nothing booked yet. <Link className="font-semibold text-brand-700" href="/spaces">Find a space</Link></p>}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-semibold">Upcoming at your spaces</h2><Link className="text-sm font-semibold text-brand-700" href="/dashboard/bookings">All requests</Link></div>
        {hosting.length ? <ul className="space-y-3">{hosting.map((b) => <BookingRow key={b.id} b={b} host />)}</ul> : <p className="card p-6 text-sm text-slate-500">No upcoming bookings. <Link className="font-semibold text-brand-700" href="/dashboard/listings/new">List a space</Link></p>}
      </section>
    </div>
  );
}

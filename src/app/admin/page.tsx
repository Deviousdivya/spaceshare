import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminPage() {
  const user = await requireUser("/admin");
  if (user.role !== "ADMIN") notFound();

  const since = new Date(Date.now() - 30 * 86400000);
  const [users, spaces, published, paid, last30, premium, recent] = await Promise.all([
    db.user.count(),
    db.space.count(),
    db.space.count({ where: { status: "PUBLISHED" } }),
    db.booking.aggregate({ where: { status: { in: ["CONFIRMED", "COMPLETED"] } }, _sum: { totalCents: true, renterFeeCents: true, ownerCommissionCents: true, renterGstCents: true, commissionGstCents: true }, _count: true }),
    db.booking.aggregate({ where: { status: { in: ["CONFIRMED", "COMPLETED"] }, paidAt: { gte: since } }, _sum: { totalCents: true, renterFeeCents: true, ownerCommissionCents: true, renterGstCents: true, commissionGstCents: true }, _count: true }),
    db.subscription.count({ where: { plan: "PREMIUM", status: "active" } }),
    db.booking.findMany({ orderBy: { createdAt: "desc" }, take: 10, include: { space: { select: { title: true } }, renter: { select: { name: true } } } }),
  ]);
  const take = (a: typeof paid) => (a._sum.renterFeeCents ?? 0) + (a._sum.ownerCommissionCents ?? 0);
  const stats = [
    { l: "Users", v: users }, { l: "Listings (published)", v: `${spaces} (${published})` }, { l: "Premium owners", v: premium },
    { l: "Gross booking value", v: formatMoney(paid._sum.totalCents ?? 0) }, { l: "GST collected on fees", v: formatMoney((paid._sum.renterGstCents ?? 0) + (paid._sum.commissionGstCents ?? 0)) }, { l: "Platform revenue (all time)", v: formatMoney(take(paid)) },
    { l: "Platform revenue (30 days)", v: formatMoney(take(last30)) }, { l: "Paid bookings (30 days)", v: last30._count },
  ];
  return (
    <div className="container-page py-10">
      <h1 className="text-2xl font-bold">Platform overview</h1>
      <p className="mb-6 text-sm text-slate-500">Revenue = renter service fees + owner commissions, excluding GST (shown separately) and Premium subscriptions.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map((s) => <div key={s.l} className="card p-5"><p className="text-sm text-slate-500">{s.l}</p><p className="mt-1 text-2xl font-bold text-ink">{s.v}</p></div>)}</div>
      <h2 className="mb-3 mt-10 text-lg font-semibold">Latest bookings</h2>
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="border-b bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Space</th><th className="px-4 py-3">Renter</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Total</th></tr></thead>
        <tbody>{recent.map((b) => <tr key={b.id} className="border-b last:border-0"><td className="px-4 py-3 font-mono text-xs">{b.code}</td><td className="px-4 py-3">{b.space.title}</td><td className="px-4 py-3">{b.renter.name}</td><td className="px-4 py-3">{b.status}</td><td className="px-4 py-3 text-right">{formatMoney(b.totalCents, b.currency)}</td></tr>)}</tbody></table></div>
    </div>
  );
}

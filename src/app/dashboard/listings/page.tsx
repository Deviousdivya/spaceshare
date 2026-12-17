import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { planOf, requireUser } from "@/lib/auth";
import { FREE_PLAN_MAX_LISTINGS } from "@/lib/constants";
import { StatusBadge } from "@/components/status-badge";
import { lowestPrice } from "@/components/space-card";

export default async function ListingsPage() {
  const user = await requireUser("/dashboard/listings");
  const spaces = await db.space.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { bookings: true } } } });
  const plan = planOf(user);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My listings</h1>
          {plan === "FREE" && <p className="text-sm text-slate-500">{spaces.length} of {FREE_PLAN_MAX_LISTINGS} free listings used</p>}
        </div>
        <Link href="/dashboard/listings/new" className="btn-primary"><Plus size={16} />New listing</Link>
      </div>
      {spaces.length === 0 ? (
        <div className="card p-10 text-center"><p className="text-slate-600">You haven&apos;t listed a space yet.</p><Link href="/dashboard/listings/new" className="btn-primary mt-4">Create your first listing</Link></div>
      ) : (
        <ul className="space-y-3">
          {spaces.map((s) => {
            const p = lowestPrice(s);
            return (
              <li key={s.id}>
                <Link href={`/dashboard/listings/${s.id}`} className="card flex items-center gap-4 p-3 transition hover:border-brand-300">
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100"><Image src={s.images[0]} alt="" fill sizes="112px" className="object-cover" /></div>
                  <div className="min-w-0 flex-1"><p className="truncate font-semibold text-ink">{s.title}</p><p className="text-sm text-slate-500">{s.city}, {s.region} · {p ? `${p.amount}/${p.per}` : "No price"} · {s._count.bookings} bookings</p></div>
                  <StatusBadge status={s.status} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

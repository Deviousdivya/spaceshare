import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { spaceCardSelect, type SpaceCard } from "@/lib/spaces";
import { SpaceCardView } from "@/components/space-card";

export default async function SavedPage() {
  const user = await requireUser("/dashboard/saved");
  const rows = await db.favorite.findMany({
    where: { userId: user.id, space: { status: "PUBLISHED" } },
    orderBy: { createdAt: "desc" },
    include: { space: { select: spaceCardSelect } },
  });
  const spaces: SpaceCard[] = rows.map((r) => ({ ...r.space, featured: r.space.owner.subscription?.plan === "PREMIUM" }));
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Saved spaces</h1>
      {spaces.length === 0 ? (
        <div className="card p-10 text-center"><p className="text-slate-600">Tap the heart on any space to save it here.</p><Link href="/spaces" className="btn-primary mt-4">Browse spaces</Link></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{spaces.map((s) => <SpaceCardView key={s.id} space={s} />)}</div>
      )}
    </div>
  );
}

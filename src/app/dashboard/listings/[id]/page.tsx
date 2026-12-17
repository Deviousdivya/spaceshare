import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { updateSpaceAction } from "@/app/actions/spaces";
import { SpaceForm } from "@/components/space-form";
import { ListingActions } from "@/components/listing-actions";
import { AvailabilityEditor } from "@/components/availability-editor";
import { StatusBadge } from "@/components/status-badge";

export default async function EditListingPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string; saved?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/dashboard/listings/${id}`);
  const space = await db.space.findFirst({ where: { id, ownerId: user.id }, include: { availability: true, blockedDates: { where: { date: { gte: new Date() } }, orderBy: { date: "asc" } } } });
  if (!space) notFound();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-1 text-sm"><Link href="/dashboard/listings" className="text-brand-700">← My listings</Link></p>
          <h1 className="text-2xl font-bold">{space.title}</h1>
          <div className="mt-2 flex items-center gap-3"><StatusBadge status={space.status} />{space.status === "PUBLISHED" && <Link href={`/spaces/${space.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">View live <ExternalLink size={14} /></Link>}</div>
        </div>
        <ListingActions id={space.id} status={space.status} />
      </div>

      {sp.created && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Draft created. Set your opening hours below, then publish.</p>}
      {sp.saved && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Changes saved.</p>}

      <section aria-labelledby="av"><h2 id="av" className="mb-4 text-xl font-semibold">Availability</h2>
        <AvailabilityEditor spaceId={space.id} rules={space.availability} blocked={space.blockedDates.map((b) => ({ id: b.id, date: b.date.toISOString().slice(0, 10), reason: b.reason }))} />
      </section>

      <section aria-labelledby="det"><h2 id="det" className="mb-4 text-xl font-semibold">Listing details</h2>
        <SpaceForm action={updateSpaceAction.bind(null, space.id)} submitLabel="Save changes" defaults={space} />
      </section>
    </div>
  );
}

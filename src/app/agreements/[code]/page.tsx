import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { formatVenueDateTime } from "@/lib/utils";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Rental agreement", robots: { index: false, follow: false } };

export default async function AgreementPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await requireUser(`/agreements/${code}`);
  const b = await db.booking.findUnique({ where: { code }, include: { agreement: true, space: { select: { ownerId: true } } } });
  if (!b?.agreement || (b.renterId !== user.id && b.space.ownerId !== user.id)) notFound();
  const a = b.agreement;
  const sig = (name: string | null, at: Date | null) => (name && at ? `${name} — signed ${formatVenueDateTime(at)} UTC` : "Not yet signed");

  return (
    <article className="mx-auto my-10 max-w-3xl bg-white px-6 print:my-0">
      <div className="mb-6 flex items-center justify-between print:hidden"><p className="text-sm text-slate-500">Status: {a.status.replace("_", " ").toLowerCase()}</p><PrintButton /></div>
      <pre className="whitespace-pre-wrap font-serif text-[15px] leading-7 text-slate-900">{a.content}</pre>
      <hr className="my-8" />
      <div className="grid gap-6 font-serif sm:grid-cols-2">
        <div><p className="text-xs uppercase tracking-wide text-slate-500">Renter</p><p className="mt-1 border-b border-slate-400 pb-1 italic">{sig(a.renterSignedName, a.renterSignedAt)}</p></div>
        <div><p className="text-xs uppercase tracking-wide text-slate-500">Owner</p><p className="mt-1 border-b border-slate-400 pb-1 italic">{sig(a.ownerSignedName, a.ownerSignedAt)}</p></div>
      </div>
      <p className="mt-8 break-all font-mono text-[10px] text-slate-400">Document fingerprint (SHA-256): {a.contentHash}</p>
    </article>
  );
}

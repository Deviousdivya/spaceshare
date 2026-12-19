import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { buildInvoice } from "@/lib/invoice";
import { company } from "@/lib/company";
import { formatMoney, formatVenueDate } from "@/lib/utils";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "Invoice", robots: { index: false, follow: false } };

export default async function InvoicePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await requireUser(`/invoices/${code}`);
  const b = await db.booking.findUnique({ where: { code }, include: { renter: { select: { name: true, email: true, gstin: true } }, space: { select: { title: true, address: true, city: true, region: true } } } });
  if (!b || b.renterId !== user.id || !b.paidAt) notFound();
  const co = company();
  const inv = buildInvoice({ code: b.code, paidAt: b.paidAt, ...b });
  const m = (c: number) => formatMoney(c, b.currency);

  return (
    <article className="mx-auto my-10 max-w-3xl bg-white px-6 text-slate-900 print:my-0">
      <div className="mb-6 flex items-center justify-between print:hidden"><p className="text-sm text-slate-500">Tax invoice</p><PrintButton /></div>
      <header className="flex flex-wrap justify-between gap-6 border-b pb-6">
        <div><h1 className="text-2xl font-bold">Tax Invoice</h1><p className="mt-1 text-sm text-slate-600">{inv.number} · {formatVenueDate(inv.date)}</p></div>
        <div className="text-right text-sm"><p className="font-semibold">{co.legalName}</p><p className="text-slate-600">{co.address}</p>{co.gstin ? <p className="text-slate-600">GSTIN: {co.gstin}</p> : <p className="text-amber-700">GSTIN not configured</p>}</div>
      </header>
      <section className="grid gap-6 py-6 text-sm sm:grid-cols-2">
        <div><p className="text-xs uppercase tracking-wide text-slate-500">Billed to</p><p className="mt-1 font-medium">{b.renter.name}</p><p className="text-slate-600">{b.renter.email}</p>{b.renter.gstin && <p className="text-slate-600">GSTIN: {b.renter.gstin}</p>}</div>
        <div><p className="text-xs uppercase tracking-wide text-slate-500">Booking</p><p className="mt-1 font-medium">{b.code}</p><p className="text-slate-600">{b.space.title}, {b.space.city}, {b.space.region}</p></div>
      </section>
      <table className="w-full text-left text-sm">
        <thead className="border-y bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-3 py-2">Description</th><th className="px-3 py-2">SAC</th><th className="px-3 py-2 text-right">Amount</th><th className="px-3 py-2 text-right">GST</th></tr></thead>
        <tbody>{inv.lines.map((l) => <tr key={l.description} className="border-b align-top"><td className="px-3 py-3">{l.description}<br /><span className="text-xs text-slate-500">{l.note}</span></td><td className="px-3 py-3">{l.sac ?? "—"}</td><td className="px-3 py-3 text-right">{m(l.amountCents)}</td><td className="px-3 py-3 text-right">{l.gstCents ? m(l.gstCents) : "—"}</td></tr>)}</tbody>
        <tfoot className="text-sm"><tr><td colSpan={3} className="px-3 pt-4 text-right text-slate-600">Taxable value of SpaceShare services</td><td className="px-3 pt-4 text-right">{m(inv.taxableCents)}</td></tr><tr><td colSpan={3} className="px-3 py-1 text-right text-slate-600">Total GST (18%)</td><td className="px-3 py-1 text-right">{m(inv.gstCents)}</td></tr><tr><td colSpan={3} className="px-3 py-2 text-right text-base font-bold">Total paid</td><td className="px-3 py-2 text-right text-base font-bold">{m(inv.totalCents)}</td></tr></tfoot>
      </table>
      <p className="mt-8 text-xs text-slate-500">This is a computer-generated invoice. SpaceShare acts as an intermediary; the rental amount is collected on behalf of the host. Place of supply and CGST/SGST/IGST split depend on the registered addresses of the parties.</p>
    </article>
  );
}

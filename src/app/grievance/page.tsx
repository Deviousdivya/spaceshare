import type { Metadata } from "next";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "Grievance redressal", alternates: { canonical: "/grievance" } };

export default function Page() {
  const co = company();
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-bold">Grievance redressal</h1>
      <p className="mt-4 text-slate-700">In line with the Information Technology Act, 2000 and the Consumer Protection (E-Commerce) Rules, 2020, complaints about listings, bookings, payments or data can be sent to our Grievance Officer. We acknowledge complaints within 48 hours and aim to resolve them within one month.</p>
      <dl className="card mt-6 space-y-3 p-6 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Grievance Officer</dt><dd className="font-medium text-ink">{co.grievanceOfficer}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Email</dt><dd className="font-medium text-ink"><a className="text-brand-700 underline" href={`mailto:${co.grievanceEmail}`}>{co.grievanceEmail}</a></dd></div>
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Operator</dt><dd className="font-medium text-ink">{co.legalName}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Address</dt><dd className="max-w-xs text-right font-medium text-ink">{co.address}</dd></div>
        {co.gstin && <div className="flex justify-between gap-4"><dt className="text-slate-500">GSTIN</dt><dd className="font-medium text-ink">{co.gstin}</dd></div>}
      </dl>
    </div>
  );
}

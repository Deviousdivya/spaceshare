import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy, Mail, Scale } from "lucide-react";
import { company } from "@/lib/company";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Reach SpaceShare support for booking, payment and hosting help, or the grievance officer for complaints.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const c = company();
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Contact us</h1>
      <p className="mt-2 text-slate-600">Most questions are answered in the <Link className="font-semibold text-brand-700" href="/faq">Help &amp; FAQ</Link>. If yours is not, we are here.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section className="card p-5" aria-labelledby="support">
          <LifeBuoy className="text-brand-600" size={22} aria-hidden />
          <h2 id="support" className="mt-3 text-base font-semibold">Support</h2>
          <p className="mt-1 text-sm text-slate-600">Bookings, payments, refunds and listing help. Please include your booking code (it starts with SS-).</p>
          <a className="btn-secondary mt-4" href={`mailto:${c.supportEmail}`}><Mail size={16} aria-hidden />{c.supportEmail}</a>
        </section>
        <section className="card p-5" aria-labelledby="grievance">
          <Scale className="text-brand-600" size={22} aria-hidden />
          <h2 id="grievance" className="mt-3 text-base font-semibold">Grievance redressal</h2>
          <p className="mt-1 text-sm text-slate-600">For complaints that support has not resolved, write to our grievance officer or read the full process.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn-secondary" href={`mailto:${c.grievanceEmail}`}><Mail size={16} aria-hidden />Email officer</a>
            <Link className="btn-ghost" href="/grievance">Process</Link>
          </div>
        </section>
      </div>
      <p className="mt-8 text-sm text-slate-500">{c.legalName}, {c.address}</p>
    </div>
  );
}

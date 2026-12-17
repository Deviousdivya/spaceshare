import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, FileSignature, Wallet } from "lucide-react";

export const metadata: Metadata = {
  title: "List your space and earn from empty rooms",
  description: "Turn unused meeting rooms, kitchens, studios, storage and warehouses into income. Set your hours and rates; SpaceShare handles bookings, agreements and payments.",
  alternates: { canonical: "/host" },
};

export default function HostPage() {
  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Earn from the space you&apos;re not using.</h1>
        <p className="mt-4 text-lg text-slate-600">A meeting room that sits empty after 3 PM. A kitchen that&apos;s idle on Mondays. A storage bay with spare shelves. List it in minutes.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/dashboard/listings/new" className="btn-primary">Create a listing</Link><Link href="/pricing" className="btn-secondary">View pricing</Link></div>
      </div>
      <div className="mx-auto mt-16 grid max-w-5xl gap-6 md:grid-cols-3">
        {[
          { i: CalendarClock, t: "You set the rules", b: "Choose weekly hours, blackout dates, minimum hours and hourly, daily or monthly rates." },
          { i: FileSignature, t: "Agreements, automatically", b: "Every booking gets a rental agreement with house rules, e-signed by both parties." },
          { i: Wallet, t: "Transparent earnings", b: "See payouts per booking and monthly earnings. Premium cuts commission to 5%." },
        ].map((x) => <div key={x.t} className="card p-6"><x.i className="text-brand-600" size={28} /><h2 className="mt-4 text-lg font-semibold">{x.t}</h2><p className="mt-2 text-sm text-slate-600">{x.b}</p></div>)}
      </div>
    </div>
  );
}

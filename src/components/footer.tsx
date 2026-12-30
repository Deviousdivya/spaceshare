import Link from "next/link";
import { Logo } from "./logo";
import { CATEGORIES } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-slate-200 bg-slate-50 print:hidden">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-slate-600">India&rsquo;s marketplace for unused business space — rent by the hour, day or month. Made in India 🇮🇳</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Browse</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {Object.values(CATEGORIES).slice(0, 6).map((c) => (
              <li key={c.slug}><Link className="hover:text-brand-700" href={`/category/${c.slug}`}>{c.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Hosting</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-brand-700" href="/host">List your space</Link></li>
            <li><Link className="hover:text-brand-700" href="/pricing">Pricing &amp; fees</Link></li>
            <li><Link className="hover:text-brand-700" href="/dashboard/listings">Manage listings</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Company</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-brand-700" href="/faq">Help &amp; FAQ</Link></li>
            <li><Link className="hover:text-brand-700" href="/contact">Contact us</Link></li>
            <li><Link className="hover:text-brand-700" href="/terms">Terms</Link></li>
            <li><Link className="hover:text-brand-700" href="/privacy">Privacy</Link></li>
            <li><Link className="hover:text-brand-700" href="/grievance">Grievance redressal</Link></li>
            <li><a className="hover:text-brand-700" href="https://github.com/Deviousdivya/spaceshare">Source on GitHub</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">© {new Date().getFullYear()} SpaceShare. All rights reserved. Place data © <a className="underline hover:text-brand-700" href="https://www.geonames.org">GeoNames</a> (CC BY 4.0).</div>
    </footer>
  );
}

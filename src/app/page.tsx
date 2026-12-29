import Link from "next/link";
import { ArrowRight, CalendarCheck, FileSignature, MapPinned, ShieldCheck, Wallet, Zap } from "lucide-react";
import { SearchBar } from "@/components/search-bar";
import { SpaceCardView } from "@/components/space-card";
import { CATEGORIES, siteUrl } from "@/lib/constants";
import { categoryCounts, cityStats, searchSpaces } from "@/lib/spaces";
import { citySlug } from "@/lib/utils";

export const revalidate = 600;

const steps = [
  { icon: MapPinned, title: "Find a space nearby", body: "Search by location, type and price. See live availability before you commit." },
  { icon: CalendarCheck, title: "Book by hour, day or month", body: "Pick a slot on the calendar. Conflicts are impossible — the database enforces it." },
  { icon: FileSignature, title: "Sign digitally, pay securely", body: "A rental agreement is generated for every booking and signed online by both sides." },
];

export default async function Home() {
  const [featured, counts, cities] = await Promise.all([
    searchSpaces({ sort: "recommended", pageSize: 6 }),
    categoryCounts(),
    cityStats(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "SpaceShare", url: siteUrl(), description: "India's marketplace for renting unused business spaces.", areaServed: "IN" },
      {
        "@type": "WebSite",
        name: "SpaceShare",
        url: siteUrl(),
        potentialAction: { "@type": "SearchAction", target: `${siteUrl()}/spaces?q={search_term_string}`, "query-input": "required name=search_term_string" },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 via-white to-white">
        <div className="container-page py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-800"><Zap size={14} /> Pay with UPI, cards & net banking · Digital agreements · GST invoices</p>
            <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-6xl">Space for every plan, <span className="text-brand-600">only when you need it.</span></h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">Rent meeting rooms, cloud kitchens, studios, godowns and warehouses from local businesses across India — by the hour, day or month. Own empty space? Turn it into income.</p>
          </div>
          <div className="mx-auto mt-10 max-w-4xl"><SearchBar /></div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-600">
            <span>Popular:</span>
            {cities.slice(0, 6).map((c) => (
              <Link key={c.city} href={`/city/${citySlug(c.city)}`} className="rounded-full border border-slate-200 bg-white px-3 py-1 hover:border-brand-300 hover:text-brand-800">{c.city}</Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Marketplace at a glance" className="container-page -mt-2">
        <dl className="grid grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white py-5 text-center shadow-sm">
          {[
            { label: "Spaces listed", value: Object.values(counts).reduce((sum, n) => sum + n, 0) },
            { label: "Cities", value: cities.length },
            { label: "Space types", value: Object.keys(CATEGORIES).length },
          ].map((s) => (
            <div key={s.label} className="px-2">
              <dd className="text-2xl font-bold text-ink sm:text-3xl">{s.value.toLocaleString("en-IN")}</dd>
              <dt className="text-xs text-slate-500 sm:text-sm">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page py-14" aria-labelledby="cats">
        <h2 id="cats" className="text-2xl font-bold sm:text-3xl">Browse by space type</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <Link key={key} href={`/category/${c.slug}`} className="card group p-5 transition hover:border-brand-300 hover:shadow-md">
              <span className="text-3xl" aria-hidden>{c.emoji}</span>
              <h3 className="mt-3 font-semibold group-hover:text-brand-700">{c.label}</h3>
              <p className="text-sm text-slate-500">{counts[key as keyof typeof CATEGORIES] ?? 0} listings</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-8" aria-labelledby="feat">
        <div className="flex items-end justify-between">
          <h2 id="feat" className="text-2xl font-bold sm:text-3xl">Featured spaces</h2>
          <Link href="/spaces" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.items.map((s, i) => <SpaceCardView key={s.id} space={s} priority={i < 3} />)}
        </div>
      </section>

      <section className="mt-12 bg-slate-950 py-16 text-white">
        <div className="container-page">
          <h2 className="text-center text-2xl font-bold !text-white sm:text-3xl">How SpaceShare works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-500 text-white"><s.icon size={22} /></div>
                <h3 className="text-lg font-semibold !text-white">{i + 1}. {s.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid items-center gap-10 rounded-3xl bg-brand-50 p-8 sm:p-12 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">Your empty room is someone&apos;s next big day.</h2>
            <p className="mt-3 text-slate-600">List a space in minutes, set your hours and prices, and get paid for every booking. Free to start; upgrade to Premium for lower commission and priority placement.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/host" className="btn-primary">Start hosting <ArrowRight size={16} /></Link>
              <Link href="/pricing" className="btn-secondary">See pricing</Link>
            </div>
          </div>
          <ul className="space-y-4">
            {[{ i: Wallet, t: "Earn from idle square footage" }, { i: ShieldCheck, t: "Signed agreements protect both sides" }, { i: CalendarCheck, t: "You control hours, blackout dates and rates" }].map(({ i: I, t }) => (
              <li key={t} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm"><I className="text-brand-600" size={22} /><span className="font-medium text-ink">{t}</span></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

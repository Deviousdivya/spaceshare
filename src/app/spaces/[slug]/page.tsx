import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, Crown, MapPin, Maximize2, ShieldCheck, Star, Users } from "lucide-react";
import { getSpaceBySlug, similarSpaces } from "@/lib/spaces";
import { SpaceCardView } from "@/components/space-card";
import { planOf } from "@/lib/auth";
import { CATEGORIES, siteUrl } from "@/lib/constants";
import { citySlug, formatMoney, minutesToLabel, formatVenueDate, truncate } from "@/lib/utils";
import { BookingWidget } from "@/components/booking-widget";
import { SpacesMap } from "@/components/map-lazy";
import { FavoriteButton } from "@/components/favorite-button";
import { ShareButton } from "@/components/share-button";
import { PhotoGallery } from "@/components/photo-gallery";
import { RecordView } from "@/components/recently-viewed";
import { lowestPrice } from "@/components/space-card";
import { OpenNowBadge } from "@/components/open-now-badge";

export const revalidate = 300;
export const dynamicParams = true;
export function generateStaticParams() { return []; }

type Props = { params: Promise<{ slug: string }> };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const space = await getSpaceBySlug((await params).slug);
  if (!space || space.status !== "PUBLISHED") return { robots: { index: false } };
  const cat = CATEGORIES[space.category];
  const price = space.hourlyRateCents ? `${formatMoney(space.hourlyRateCents)}/hr` : space.dailyRateCents ? `${formatMoney(space.dailyRateCents)}/day` : `${formatMoney(space.monthlyRateCents ?? 0)}/mo`;
  const description = `${space.title}: ${cat.label.toLowerCase().replace(/s$/, "")} in ${space.city}, ${space.region} for up to ${space.capacity} people from ${price}. ${truncate(space.description, 110)}`;
  return {
    title: `${space.title} — ${cat.label} in ${space.city}`,
    description,
    alternates: { canonical: `/spaces/${space.slug}` },
    openGraph: { title: space.title, description, images: [{ url: space.images[0] }], type: "website" },
    twitter: { card: "summary_large_image", title: space.title, description, images: [space.images[0]] },
  };
}

export default async function SpacePage({ params }: Props) {
  const space = await getSpaceBySlug((await params).slug);
  if (!space || space.status !== "PUBLISHED") notFound();
  const cat = CATEGORIES[space.category];
  const premium = planOf(space.owner) === "PREMIUM";
  const similar = await similarSpaces(space);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl()}/spaces/${space.slug}`,
    name: space.title,
    description: space.description,
    image: space.images,
    url: `${siteUrl()}/spaces/${space.slug}`,
    address: { "@type": "PostalAddress", streetAddress: space.address, addressLocality: space.city, addressRegion: space.region, postalCode: space.pincode ?? undefined, addressCountry: "IN" },
    currenciesAccepted: "INR",
    paymentAccepted: "UPI, Credit Card, Debit Card, Net Banking",
    areaServed: { "@type": "Country", name: "India" },
    geo: { "@type": "GeoCoordinates", latitude: space.lat, longitude: space.lng },
    ...(space.ratingCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: space.ratingAvg, reviewCount: space.ratingCount } } : {}),
    priceRange: [space.hourlyRateCents, space.dailyRateCents, space.monthlyRateCents].filter(Boolean).map((c) => formatMoney(c!)).join(" – "),
    openingHoursSpecification: space.availability.map((a) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: DAYS[a.weekday],
      opens: `${String(Math.floor(a.openMinute / 60)).padStart(2, "0")}:${String(a.openMinute % 60).padStart(2, "0")}`,
      closes: `${String(Math.floor(a.closeMinute / 60) % 24).padStart(2, "0")}:${String(a.closeMinute % 60).padStart(2, "0")}`,
    })),
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Spaces", item: `${siteUrl()}/spaces` },
      { "@type": "ListItem", position: 2, name: cat.label, item: `${siteUrl()}/category/${cat.slug}` },
      { "@type": "ListItem", position: 3, name: space.title },
    ],
  };

  return (
    <div className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbs]) }} />
      <RecordView space={{ slug: space.slug, title: space.title, city: space.city, image: space.images[0], price: lowestPrice(space)?.amount ?? null }} />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500">
        <Link href="/spaces" className="hover:text-brand-700">Spaces</Link> / <Link href={`/category/${cat.slug}`} className="hover:text-brand-700">{cat.label}</Link> / <Link href={`/city/${citySlug(space.city)}`} className="hover:text-brand-700">{space.city}</Link>
      </nav>

      <div className="flex items-start justify-between gap-4"><h1 className="text-3xl font-bold sm:text-4xl">{space.title}</h1><div className="flex shrink-0 items-center gap-2"><ShareButton title={space.title} path={`/spaces/${space.slug}`} className="btn-secondary !py-2" /><FavoriteButton spaceId={space.id} className="border border-slate-200" /></div></div>
      <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
        {space.ratingCount > 0 && <span className="inline-flex items-center gap-1 font-medium text-ink"><Star size={15} className="fill-amber-400 text-amber-400" />{space.ratingAvg.toFixed(1)} ({space.ratingCount} review{space.ratingCount > 1 ? "s" : ""})</span>}
        <span className="inline-flex items-center gap-1"><MapPin size={15} />{space.address}, {space.city}, {space.region}{space.pincode ? ` ${space.pincode}` : ""}</span>
        <span className="chip">{cat.label}</span>
        {premium && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900"><Crown size={12} />Premium host</span>}
      </p>

      <PhotoGallery images={space.images} title={space.title} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <nav aria-label="On this page" className="sticky top-16 z-30 -mx-4 overflow-x-auto border-b border-slate-100 bg-white/90 px-4 backdrop-blur sm:mx-0 sm:px-0">
            <ul className="flex gap-1 whitespace-nowrap py-2 text-sm font-medium">
              {[["#about", "About"], ...(space.amenities.length ? [["#amen-section", "Amenities"]] : []), ["#hours-section", "Hours"], ...(space.rules ? [["#rules-section", "Rules"]] : []), ["#loc-section", "Location"], ["#rev-section", "Reviews"]].map(([href, label]) => (
                <li key={href}><a href={href} className="rounded-lg px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-ink">{label}</a></li>
              ))}
            </ul>
          </nav>
          <section id="about" className="scroll-mt-32">
            <div className="flex flex-wrap gap-6 border-b border-slate-100 pb-6 text-sm">
              <span className="inline-flex items-center gap-2"><Users className="text-brand-600" size={18} />Up to <strong className="text-ink">{space.capacity}</strong> guests</span>
              {space.areaSqft && <span className="inline-flex items-center gap-2"><Maximize2 className="text-brand-600" size={18} /><strong className="text-ink">{space.areaSqft.toLocaleString()}</strong> sq ft</span>}
              {space.hourlyRateCents && <span className="inline-flex items-center gap-2"><Clock className="text-brand-600" size={18} />Min. <strong className="text-ink">{space.minHours}h</strong> hourly booking</span>}
              <span className="inline-flex items-center gap-2"><ShieldCheck className="text-brand-600" size={18} />Digital agreement included</span>
            </div>
            <h2 className="mb-3 mt-6 text-xl font-semibold">About this space</h2>
            <p className="whitespace-pre-line leading-relaxed text-slate-700">{space.description}</p>
            <p className="mt-4 text-sm text-slate-500">Hosted by <strong className="text-ink">{space.owner.name}</strong> · on SpaceShare since {formatVenueDate(space.owner.createdAt)}</p>
          </section>

          {space.amenities.length > 0 && (
            <section id="amen-section" aria-labelledby="amen" className="scroll-mt-32">
              <h2 id="amen" className="mb-4 text-xl font-semibold">Amenities</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {space.amenities.map((a) => <li key={a} className="flex items-center gap-2"><Check size={16} className="text-brand-600" />{a}</li>)}
              </ul>
            </section>
          )}

          <section id="hours-section" aria-labelledby="hours" className="scroll-mt-32">
            <div className="mb-4 flex flex-wrap items-center gap-3"><h2 id="hours" className="text-xl font-semibold">Opening hours</h2><OpenNowBadge rules={space.availability} /></div>
            <ul className="grid max-w-sm gap-2 text-sm">
              {DAYS.map((d, i) => {
                const r = space.availability.find((a) => a.weekday === i);
                return <li key={d} className="flex justify-between border-b border-slate-100 pb-2"><span className="font-medium">{d}</span><span className={r ? "" : "text-slate-400"}>{r ? `${minutesToLabel(r.openMinute)} – ${minutesToLabel(r.closeMinute)}` : "Closed"}</span></li>;
              })}
            </ul>
          </section>

          {space.rules && (
            <section id="rules-section" aria-labelledby="rules" className="scroll-mt-32">
              <h2 id="rules" className="mb-3 text-xl font-semibold">House rules</h2>
              <p className="whitespace-pre-line text-slate-700">{space.rules}</p>
            </section>
          )}

          <section id="loc-section" aria-labelledby="loc" className="scroll-mt-32">
            <h2 id="loc" className="mb-4 text-xl font-semibold">Location</h2>
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <SpacesMap pins={[{ id: space.id, slug: space.slug, title: space.title, lat: space.lat, lng: space.lng }]} height={320} center={[space.lat, space.lng]} />
            </div>
            <p className="mt-2 text-sm text-slate-500">Exact address is shared in your booking confirmation.</p>
          </section>

          <section id="rev-section" aria-labelledby="rev" className="scroll-mt-32">
            <h2 id="rev" className="mb-4 text-xl font-semibold">Reviews</h2>
            {space.reviews.length === 0 ? <p className="text-slate-500">No reviews yet — be the first to book and review.</p> : (
              <ul className="space-y-5">
                {space.reviews.map((r) => (
                  <li key={r.id} className="card p-4">
                    <div className="flex items-center justify-between"><strong className="text-ink">{r.author.name}</strong><span className="inline-flex" aria-label={`${r.rating} out of 5`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} className={i < r.rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />)}</span></div>
                    <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                    <p className="mt-2 text-xs text-slate-400">{formatVenueDate(r.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingWidget
            spaceId={space.id}
            slug={space.slug}
            currency={space.currency}
            minHours={space.minHours}
            capacity={space.capacity}
            rates={{ hourlyRateCents: space.hourlyRateCents, dailyRateCents: space.dailyRateCents, monthlyRateCents: space.monthlyRateCents }}
          />
        </aside>
      </div>
      {similar.length > 0 && (
        <section className="mt-16" aria-labelledby="similar">
          <h2 id="similar" className="mb-5 text-xl font-semibold">Similar {cat.label.toLowerCase()}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <SpaceCardView key={s.id} space={s} />)}</div>
        </section>
      )}
    </div>
  );
}

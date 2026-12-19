import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { COMMISSION_RATE, FREE_PLAN_MAX_LISTINGS, PREMIUM_PRICE_CENTS, RENTER_FEE_RATE } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";
import { computeQuote } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Pricing & fees in ₹",
  description: "SpaceShare is free to list across India. Renters pay a small service fee; owners pay commission only when they earn, with a Premium plan for lower rates. GST applies to platform fees.",
  alternates: { canonical: "/pricing" },
};

const FAQ = [
  { q: "Is it free to list a space?", a: "Yes. Listing is free and you only pay commission when a booking is paid. The Free plan allows up to 3 listings." },
  { q: "Who pays the fees?", a: "Renters pay an 8% service fee on top of the rental price. Owners pay 12% commission on Free and 5% on Premium, deducted from the payout. 18% GST applies to these platform fees." },
  { q: "Which payment methods are supported?", a: "UPI, debit and credit cards, net banking and wallets through Razorpay. All prices are in Indian rupees (₹)." },
  { q: "Do I get a GST invoice?", a: "Yes. Every paid booking has a printable invoice showing the SpaceShare fee and the GST charged on it." },
  { q: "What is the cancellation policy?", a: "Renters who cancel more than 24 hours before the start time get a full refund. If an owner cancels, the renter is always refunded in full." },
  { q: "Can I rent by the hour, day or month?", a: "Yes. Each owner chooses which of hourly, daily and monthly rates to offer, plus their opening hours and blackout dates." },
];

export default function PricingPage() {
  const example = 1000000; // ₹10,000 in paise
  const rates = { hourlyRateCents: example, dailyRateCents: null, monthlyRateCents: null };
  const free = computeQuote(rates, "HOUR", 1, "FREE");
  const premium = computeQuote(rates, "HOUR", 1, "PREMIUM");
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="container-page py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-extrabold">Simple pricing. Both sides share the cost.</h1>
        <p className="mt-4 text-lg text-slate-600">Listing is free. We only earn when a booking happens — and Premium owners keep more of every booking. All prices in ₹; 18% GST applies to SpaceShare fees.</p>
      </div>
      <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
        <div className="card p-8">
          <h2 className="text-xl font-semibold">Free</h2>
          <p className="mt-2 text-4xl font-bold text-ink">₹0</p>
          <ul className="mt-6 space-y-3 text-sm">{[`Up to ${FREE_PLAN_MAX_LISTINGS} listings`, `${COMMISSION_RATE.FREE * 100}% commission on each booking`, "Availability calendar & digital agreements", "Booking & payment management"].map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand-600" />{f}</li>)}</ul>
          <Link href="/signup" className="btn-secondary mt-8 w-full">Start for free</Link>
        </div>
        <div className="card relative p-8 ring-2 ring-brand-500">
          <span className="absolute -top-3 right-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white">Best for hosts</span>
          <h2 className="text-xl font-semibold">Premium</h2>
          <p className="mt-2 text-4xl font-bold text-ink">{formatMoney(PREMIUM_PRICE_CENTS)}<span className="text-base font-normal text-slate-500">/month</span></p>
          <ul className="mt-6 space-y-3 text-sm">{["Unlimited listings", `Only ${COMMISSION_RATE.PREMIUM * 100}% commission`, "Featured badge & priority placement in search", "Everything in Free"].map((f) => <li key={f} className="flex gap-2"><Check size={16} className="mt-0.5 text-brand-600" />{f}</li>)}</ul>
          <Link href="/dashboard/subscription" className="btn-primary mt-8 w-full">Go Premium</Link>
        </div>
      </div>
      <section className="mx-auto mt-14 max-w-3xl card p-8" aria-labelledby="ex">
        <h2 id="ex" className="text-xl font-semibold">Example: a {formatMoney(example)} booking (₹ amounts, GST included)</h2>
        <div className="mt-4 grid gap-6 text-sm sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-ink">The renter pays</h3>
            <p className="mt-1 text-slate-600">{formatMoney(free.subtotalCents)} rental + {formatMoney(free.renterFeeCents)} service fee ({RENTER_FEE_RATE * 100}%) + {formatMoney(free.renterGstCents)} GST = <strong className="text-ink">{formatMoney(free.totalCents)}</strong></p>
          </div>
          <div>
            <h3 className="font-semibold text-ink">The owner receives</h3>
            <p className="mt-1 text-slate-600">Free ({COMMISSION_RATE.FREE * 100}% + GST): <strong className="text-ink">{formatMoney(free.ownerPayoutCents)}</strong><br />Premium ({COMMISSION_RATE.PREMIUM * 100}% + GST): <strong className="text-ink">{formatMoney(premium.ownerPayoutCents)}</strong></p>
          </div>
        </div>
      </section>
      <section className="mx-auto mt-14 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="text-2xl font-bold">Frequently asked questions</h2>
        <dl className="mt-6 divide-y divide-slate-200">
          {FAQ.map((f) => <div key={f.q} className="py-4"><dt className="font-semibold text-ink">{f.q}</dt><dd className="mt-1 text-slate-600">{f.a}</dd></div>)}
        </dl>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { COMMISSION_RATE, FREE_PLAN_MAX_LISTINGS, MIN_LEAD_MINUTES, PENDING_HOLD_MINUTES, PLATFORM_GST_RATE, PREMIUM_PRICE_CENTS, RENTER_FEE_RATE, siteUrl } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Help & FAQ",
  description: "Answers about booking, payments, GST invoices, cancellations, agreements and hosting on SpaceShare.",
  alternates: { canonical: "/faq" },
};

const pct = (rate: number) => `${Math.round(rate * 100)}%`;

const sections: { heading: string; items: { q: string; a: string }[] }[] = [
  {
    heading: "Booking",
    items: [
      { q: "How do I book a space?", a: "Open a listing, pick hourly, daily or monthly rental, choose your dates and times and confirm. Your slot is held for you while you pay, so nobody else can book the same time." },
      { q: "How long is my slot held before I pay?", a: `An unpaid booking is held for ${PENDING_HOLD_MINUTES} minutes. If payment is not completed in that time the booking expires and the slot is released.` },
      { q: "How far in advance must I book?", a: `Bookings must start at least ${MIN_LEAD_MINUTES} minutes from now so hosts have time to prepare the space.` },
      { q: "Can two people book the same time?", a: "No. Overlapping bookings are rejected by the database itself, not just the page you are looking at." },
    ],
  },
  {
    heading: "Payments and invoices",
    items: [
      { q: "Which payment methods are accepted?", a: "UPI, debit and credit cards and net banking, processed by Razorpay. SpaceShare never sees or stores your card details." },
      { q: "What fees do renters pay?", a: `A service fee of ${pct(RENTER_FEE_RATE)} of the rental, plus ${pct(PLATFORM_GST_RATE)} GST on that fee. The total is shown before you pay.` },
      { q: "Do I get a GST invoice?", a: "Yes. A GST invoice is available from the booking page as soon as the payment is received, and you can print it or save it as a PDF." },
    ],
  },
  {
    heading: "Cancellations and refunds",
    items: [
      { q: "What is the cancellation policy?", a: "Renters get a full refund when they cancel more than 24 hours before the start time. Hosts who cancel always refund the renter in full." },
      { q: "Where do I cancel?", a: "Open the booking from your dashboard and choose Cancel booking." },
    ],
  },
  {
    heading: "Agreements",
    items: [
      { q: "Is there a rental agreement?", a: "Every booking generates a rental agreement that both the renter and the host sign online by typing their full name. The agreement is stored with a SHA-256 fingerprint so later edits can be detected." },
    ],
  },
  {
    heading: "Hosting",
    items: [
      { q: "What does hosting cost?", a: `Listing is free. The platform commission is ${pct(COMMISSION_RATE.FREE)} on the Free plan and ${pct(COMMISSION_RATE.PREMIUM)} on Premium, plus ${pct(PLATFORM_GST_RATE)} GST on the commission.` },
      { q: "How many spaces can I list?", a: `The Free plan allows up to ${FREE_PLAN_MAX_LISTINGS} listings. Premium (${formatMoney(PREMIUM_PRICE_CENTS)} for 30 days) removes the limit and gives lower commission and priority placement.` },
      { q: "Can I block dates or set my own hours?", a: "Yes. Set weekly opening hours per listing and block individual dates from the listing's availability editor." },
    ],
  },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${siteUrl()}/faq`,
    mainEntity: sections.flatMap((s) => s.items).map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
  };

  return (
    <div className="container-page max-w-3xl py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-3xl font-bold sm:text-4xl">Help &amp; FAQ</h1>
      <p className="mt-2 text-slate-600">Quick answers about booking, paying and hosting. Can&apos;t find yours? <Link className="font-semibold text-brand-700" href="/contact">Contact us</Link>.</p>
      <div className="mt-10 space-y-10">
        {sections.map((s) => (
          <section key={s.heading} aria-labelledby={`faq-${s.heading}`}>
            <h2 id={`faq-${s.heading}`} className="mb-3 text-xl font-semibold">{s.heading}</h2>
            <div className="space-y-2">
              {s.items.map((i) => (
                <details key={i.q} className="card group px-4 py-3">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-ink">
                    {i.q}
                    <ChevronDown size={18} className="shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{i.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

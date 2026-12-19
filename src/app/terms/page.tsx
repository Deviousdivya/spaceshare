import type { Metadata } from "next";
import { company } from "@/lib/company";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

export default function Page() {
  const co = company();
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-500">Operated by {co.legalName}, {co.address}. Governed by the laws of India.</p>
      <div className="mt-6 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold">
        <p>SpaceShare is an online marketplace that connects people who have unused space (&ldquo;Owners&rdquo;) with people who need space temporarily (&ldquo;Renters&rdquo;). SpaceShare is an intermediary under the Information Technology Act, 2000 and is not a party to the licence between an Owner and a Renter.</p>
        <h2>Prices, GST and payments</h2>
        <p>All prices are in Indian rupees (₹). Renters pay the listed rental price plus a SpaceShare service fee and 18% GST on that fee. Owners receive the rental price minus SpaceShare commission (12% on the Free plan, 5% on Premium) and 18% GST on the commission. Owners are responsible for their own GST registration and tax obligations on the rental price. Payments are processed by Razorpay via UPI, cards, net banking and wallets.</p>
        <h2>Bookings and cancellations</h2>
        <p>A booking is confirmed when payment succeeds. Renters who cancel more than 24 hours before the start time receive a full refund to the original payment method; later cancellations are not refunded. If an Owner cancels, the Renter is always refunded in full. Refunds are initiated immediately and typically reach the account within 5–7 working days, depending on the bank.</p>
        <h2>Licence, not tenancy</h2>
        <p>A booking grants a temporary licence to use a space. It does not create a tenancy or any interest in the property. Owners confirm they have the right to rent out the space and have obtained any required permissions.</p>
        <h2>Conduct and compliance</h2>
        <p>Users must provide accurate information, use spaces lawfully and with care, and hold the licences their activity needs (for example FSSAI registration for food businesses, fire safety and local-authority permissions). Listings and bookings for unlawful purposes are prohibited and may be removed.</p>
        <h2>Electronic agreements</h2>
        <p>Rental agreements are signed electronically and carry the validity given to electronic signatures by the Information Technology Act, 2000.</p>
        <h2>Liability</h2>
        <p>Spaces are provided by independent Owners. To the extent permitted by law, SpaceShare is not liable for losses arising from the use of a space. Nothing limits statutory rights of consumers.</p>
        <h2>Disputes</h2>
        <p>Please contact our <a className="text-brand-700 underline" href="/grievance">Grievance Officer</a> first. Courts in India have jurisdiction, subject to any statutory right of consumers to approach the appropriate forum.</p>
      </div>
    </div>
  );
}

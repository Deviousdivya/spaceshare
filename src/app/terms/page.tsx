import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-bold">Terms of Service</h1>
      <div className="mt-6 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold">
        <p>SpaceShare is a marketplace that connects people who have unused space (&ldquo;Owners&rdquo;) with people who need space (&ldquo;Renters&rdquo;). SpaceShare is not a party to the rental licence between them.</p><h2>Bookings &amp; payments</h2><p>Bookings are confirmed when payment succeeds. Renters pay the listed rate plus a service fee. Owners receive the rate minus commission (12% on Free, 5% on Premium).</p><h2>Cancellations</h2><p>Renters who cancel more than 24 hours before the start time receive a full refund. Later cancellations are not refunded. If an Owner cancels, the Renter is always refunded in full.</p><h2>Conduct</h2><p>Users must provide accurate listings, use spaces lawfully and with care, and hold any permits or insurance their activity requires.</p><h2>Liability</h2><p>Spaces are provided by independent Owners. To the extent permitted by law, SpaceShare is not liable for losses arising from use of a space.</p>
      </div>
    </div>
  );
}

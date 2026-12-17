import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Page() {
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <div className="mt-6 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold">
        <p>We collect the information needed to run the marketplace: your name, email, bookings, listings and payment status. Passwords are stored only as bcrypt hashes. Card details are handled by our payment processor and never touch our servers.</p><h2>How we use data</h2><p>To operate bookings, send confirmations, prevent fraud and improve the service. We do not sell personal data.</p><h2>Agreements</h2><p>When you sign a rental agreement we store your typed name, a timestamp and a salted hash of your IP address as evidence of signing.</p><h2>Your rights</h2><p>You can request access to or deletion of your data by contacting us via the repository on GitHub.</p>
      </div>
    </div>
  );
}

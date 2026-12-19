import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

export default function Page() {
  return (
    <div className="container-page max-w-3xl py-14">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500">This policy is written to align with the Digital Personal Data Protection Act, 2023.</p>
      <div className="mt-6 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold">
        <h2>What we collect, and why</h2>
        <p>Name, email, optional mobile number and GSTIN, listings, bookings and payment status — only what is needed to run bookings, issue invoices, prevent fraud and meet legal obligations. Passwords are stored only as bcrypt hashes. Card, UPI and bank details are handled by Razorpay and never reach our servers.</p>
        <h2>Consent and purpose</h2>
        <p>You provide this data when you create an account or book a space, and we use it only for those purposes. We do not sell personal data or use it for unrelated advertising.</p>
        <h2>Agreements</h2>
        <p>When you sign a rental agreement we store your typed name, a timestamp and a salted hash of your IP address as evidence of signing.</p>
        <h2>Sharing</h2>
        <p>A renter and owner see each other&rsquo;s name and booking details for a confirmed booking. Service providers (payments, email, hosting) process data on our behalf.</p>
        <h2>Retention</h2>
        <p>Account data is kept while your account is active. Tax and invoice records are retained for the period required by Indian law, even after account deletion.</p>
        <h2>Your rights</h2>
        <p>You can access, correct and erase your data from Account settings, withdraw consent by deleting your account, and raise any complaint with our <a className="text-brand-700 underline" href="/grievance">Grievance Officer</a>.</p>
      </div>
    </div>
  );
}

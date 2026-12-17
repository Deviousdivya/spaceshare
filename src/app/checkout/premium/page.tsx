import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { paymentMode } from "@/lib/payments";
import { PREMIUM_PRICE_CENTS } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";
import { payPremiumSandboxAction } from "@/app/actions/payments";

export const metadata: Metadata = { title: "Upgrade to Premium", robots: { index: false, follow: false } };

export default async function PremiumCheckout() {
  await requireUser("/checkout/premium");
  if (paymentMode() !== "sandbox") redirect("/dashboard/subscription");
  return (
    <div className="container-page grid place-items-center py-14">
      <div className="card w-full max-w-lg p-8">
        <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><strong>Test mode.</strong> No real money is charged.</p>
        <h1 className="text-2xl font-bold">SpaceShare Premium</h1>
        <p className="mt-2 text-sm text-slate-600">Unlimited listings, 5% commission (instead of 12%) and priority placement in search.</p>
        <p className="my-6 text-3xl font-bold text-ink">{formatMoney(PREMIUM_PRICE_CENTS)}<span className="text-base font-normal text-slate-500"> / month</span></p>
        <form action={payPremiumSandboxAction}><button className="btn-primary w-full">Subscribe (test)</button></form>
      </div>
    </div>
  );
}

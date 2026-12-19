import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { createPremiumOrder, paymentMode } from "@/lib/payments";
import { COMMISSION_RATE, PREMIUM_PERIOD_DAYS, PREMIUM_PRICE_CENTS } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";
import { payPremiumSandboxAction } from "@/app/actions/payments";
import { RazorpayCheckout } from "@/components/razorpay-checkout";
import { razorpayKeyId } from "@/lib/razorpay";

export const metadata: Metadata = { title: "Upgrade to Premium", robots: { index: false, follow: false } };

export default async function PremiumCheckout() {
  const user = await requireUser("/checkout/premium");
  const mode = paymentMode();
  const order = mode === "razorpay" ? await createPremiumOrder(user) : null;
  return (
    <div className="container-page grid place-items-center py-14">
      <div className="card w-full max-w-lg p-8">
        {mode === "sandbox" && <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"><strong>Test mode.</strong> No real money is charged.</p>}
        <h1 className="text-2xl font-bold">SpaceShare Premium</h1>
        <p className="mt-2 text-sm text-slate-600">Unlimited listings, {COMMISSION_RATE.PREMIUM * 100}% commission (instead of {COMMISSION_RATE.FREE * 100}%) and priority placement in search for {PREMIUM_PERIOD_DAYS} days.</p>
        <p className="my-6 text-3xl font-bold text-ink">{formatMoney(PREMIUM_PRICE_CENTS)}<span className="text-base font-normal text-slate-500"> / month + GST</span></p>
        {order ? (
          <RazorpayCheckout keyId={razorpayKeyId()} orderId={order.id} amountPaise={PREMIUM_PRICE_CENTS} label={`Pay ${formatMoney(PREMIUM_PRICE_CENTS)}`} description="SpaceShare Premium (30 days)" kind="premium" prefill={{ name: user.name, email: user.email }} />
        ) : (
          <form action={payPremiumSandboxAction}><button className="btn-primary w-full">Subscribe (test)</button></form>
        )}
      </div>
    </div>
  );
}

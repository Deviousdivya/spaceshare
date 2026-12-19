import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.razorpay.com/v1";

export const razorpayConfigured = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
export const razorpayKeyId = () => process.env.RAZORPAY_KEY_ID ?? "";

function auth() {
  const id = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new Error("Razorpay is not configured");
  return `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`;
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: auth(), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${data?.error?.description ?? "request failed"}`);
  return data as T;
}

export type RazorpayOrder = { id: string; amount: number; currency: string; receipt: string; status: string };

/** Amount is in paise. `receipt` must be <= 40 chars. */
export const createOrder = (amountPaise: number, receipt: string, notes: Record<string, string>) =>
  call<RazorpayOrder>("/orders", { amount: amountPaise, currency: "INR", receipt: receipt.slice(0, 40), notes });

export const refundPayment = (paymentId: string, amountPaise: number, notes: Record<string, string> = {}) =>
  call<{ id: string; status: string }>(`/payments/${paymentId}/refund`, { amount: amountPaise, speed: "normal", notes });

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const hmac = (secret: string, payload: string) => createHmac("sha256", secret).update(payload).digest("hex");

/** Verifies the signature the Checkout handler returns: HMAC_SHA256(order_id|payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string, secret = process.env.RAZORPAY_KEY_SECRET ?? "") {
  if (!secret || !signature) return false;
  return safeEqual(hmac(secret, `${orderId}|${paymentId}`), signature);
}

/** Verifies the X-Razorpay-Signature header over the raw webhook body. */
export function verifyWebhookSignature(rawBody: string, signature: string, secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "") {
  if (!secret || !signature) return false;
  return safeEqual(hmac(secret, rawBody), signature);
}

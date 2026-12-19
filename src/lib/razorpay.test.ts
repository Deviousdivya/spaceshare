import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyCheckoutSignature, verifyWebhookSignature } from "./razorpay";

const sign = (secret: string, payload: string) => createHmac("sha256", secret).update(payload).digest("hex");

describe("verifyCheckoutSignature", () => {
  it("accepts a correct order|payment signature", () => {
    const sig = sign("topsecret", "order_ABC|pay_XYZ");
    expect(verifyCheckoutSignature("order_ABC", "pay_XYZ", sig, "topsecret")).toBe(true);
  });
  it("rejects tampered ids, wrong secrets and empty signatures", () => {
    const sig = sign("topsecret", "order_ABC|pay_XYZ");
    expect(verifyCheckoutSignature("order_ABC", "pay_OTHER", sig, "topsecret")).toBe(false);
    expect(verifyCheckoutSignature("order_ABC", "pay_XYZ", sig, "wrong")).toBe(false);
    expect(verifyCheckoutSignature("order_ABC", "pay_XYZ", "", "topsecret")).toBe(false);
    expect(verifyCheckoutSignature("order_ABC", "pay_XYZ", "deadbeef", "topsecret")).toBe(false);
  });
});

describe("verifyWebhookSignature", () => {
  const body = JSON.stringify({ event: "payment.captured", payload: {} });
  it("validates the raw body", () => {
    expect(verifyWebhookSignature(body, sign("whsec", body), "whsec")).toBe(true);
    expect(verifyWebhookSignature(body + " ", sign("whsec", body), "whsec")).toBe(false);
  });
  it("fails closed when the secret is missing", () => {
    expect(verifyWebhookSignature(body, sign("", body), "")).toBe(false);
  });
});

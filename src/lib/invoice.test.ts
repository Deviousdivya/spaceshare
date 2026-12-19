import { describe, expect, it } from "vitest";
import { buildInvoice, PLATFORM_FEE_SAC } from "./invoice";
import { computeQuote } from "./pricing";

describe("buildInvoice", () => {
  const q = computeQuote({ hourlyRateCents: 60000, dailyRateCents: null, monthlyRateCents: null }, "HOUR", 3, "FREE");
  const inv = buildInvoice({ code: "SS-ABCD1234", paidAt: new Date("2030-01-07T10:00:00Z"), ...q });

  it("numbers invoices from the booking code", () => {
    expect(inv.number).toBe("INV-ABCD1234");
  });
  it("charges GST only on the platform fee line", () => {
    expect(inv.lines[0].gstCents).toBe(0);
    expect(inv.lines[1]).toMatchObject({ sac: PLATFORM_FEE_SAC, amountCents: q.renterFeeCents, gstCents: q.renterGstCents });
    expect(inv.taxableCents).toBe(q.renterFeeCents);
  });
  it("reconciles to the amount the renter paid", () => {
    expect(inv.reconciles).toBe(true);
    expect(inv.totalCents).toBe(q.totalCents);
  });
});

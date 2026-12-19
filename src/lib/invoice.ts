import { PLATFORM_GST_RATE } from "./constants";

export type InvoiceInput = {
  code: string;
  paidAt: Date;
  subtotalCents: number;
  renterFeeCents: number;
  renterGstCents: number;
  totalCents: number;
};

/** SAC for "other support services" under which marketplace platform fees are commonly invoiced. Confirm with your CA. */
export const PLATFORM_FEE_SAC = "998599";

export function buildInvoice(i: InvoiceInput) {
  const lines = [
    { description: "Space rental (collected on behalf of the host)", sac: null as string | null, amountCents: i.subtotalCents, gstCents: 0, note: "Host is the supplier; GST, if applicable, is the host's responsibility" },
    { description: "SpaceShare platform service fee", sac: PLATFORM_FEE_SAC, amountCents: i.renterFeeCents, gstCents: i.renterGstCents, note: `GST @ ${PLATFORM_GST_RATE * 100}%` },
  ];
  const taxable = i.renterFeeCents;
  const reconciles = i.subtotalCents + i.renterFeeCents + i.renterGstCents === i.totalCents;
  return {
    number: `INV-${i.code.replace(/^SS-/, "")}`,
    date: i.paidAt,
    lines,
    taxableCents: taxable,
    gstCents: i.renterGstCents,
    totalCents: i.totalCents,
    reconciles,
  };
}

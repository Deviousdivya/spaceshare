import { createHash } from "node:crypto";
import { formatMoney, formatVenueDateTime } from "./utils";

export type AgreementInput = {
  code: string;
  spaceTitle: string;
  address: string;
  ownerName: string;
  renterName: string;
  startAt: Date;
  endAt: Date;
  unitLabel: string;
  quantity: number;
  subtotalCents: number;
  currency: string;
  guests: number;
  purpose?: string | null;
  rules?: string | null;
};

/** Plain-text rental agreement snapshot; hashed so later edits to the listing never alter what was signed. */
export function buildAgreement(i: AgreementInput) {
  const money = (c: number) => formatMoney(c, i.currency);
  const content = [
    `SPACE RENTAL AGREEMENT — ${i.code}`,
    ``,
    `This agreement is between ${i.ownerName} ("Owner") and ${i.renterName} ("Renter"), made through the SpaceShare marketplace.`,
    ``,
    `1. SPACE. The Owner grants the Renter a temporary, non-exclusive licence to use "${i.spaceTitle}" located at ${i.address} (the "Space").`,
    `2. TERM. From ${formatVenueDateTime(i.startAt)} to ${formatVenueDateTime(i.endAt)} (venue local time) — ${i.quantity} ${i.unitLabel}.`,
    `3. FEES. Rental fee of ${money(i.subtotalCents)} for the term, paid through SpaceShare. SpaceShare fees are disclosed at checkout.`,
    `4. PERMITTED USE. ${i.purpose?.trim() ? i.purpose.trim() : "General business use consistent with the listing."} Maximum ${i.guests} guest${i.guests > 1 ? "s" : ""} unless the listing allows more.`,
    `5. HOUSE RULES. ${i.rules?.trim() ? i.rules.trim() : "Leave the Space clean and in the condition it was found."}`,
    `6. CONDITION & DAMAGE. The Renter will use the Space with reasonable care and is responsible for damage caused by the Renter or their guests, excluding normal wear and tear.`,
    `7. COMPLIANCE. The Renter will comply with applicable laws, permits and insurance requirements for their activity. The Owner confirms they have the right to rent the Space.`,
    `8. CANCELLATION. Cancellations made more than 24 hours before the start are refunded in full. Later cancellations are not refunded.`,
    `9. LIABILITY. Each party is responsible for its own acts. The Owner is not liable for the Renter's property left in the Space; SpaceShare is a marketplace and not a party to this licence.`,
    `10. ELECTRONIC SIGNATURE. Typing a full legal name and confirming constitutes a binding electronic signature under applicable e-signature law.`,
  ].join("\n");
  return { content, contentHash: createHash("sha256").update(content).digest("hex") };
}

export const hashIp = (ip: string | null) =>
  ip ? createHash("sha256").update(`${ip}|${process.env.AUTH_SECRET ?? ""}`).digest("hex").slice(0, 32) : null;

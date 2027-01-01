import type { BookingUnit, Plan } from "@prisma/client";
import { COMMISSION_RATE, PLATFORM_GST_RATE, RENTER_FEE_RATE } from "./constants";

export type Rates = {
  hourlyRateCents: number | null;
  dailyRateCents: number | null;
  monthlyRateCents: number | null;
};

export type Quote = {
  unit: BookingUnit;
  quantity: number;
  unitPriceCents: number;
  subtotalCents: number;
  renterFeeCents: number;
  renterGstCents: number;
  totalCents: number;
  ownerCommissionCents: number;
  commissionGstCents: number;
  ownerPayoutCents: number;
  commissionRate: number;
};

/** Return the price for a booking unit, or null if it is not offered. */
export function rateFor(rates: Rates, unit: BookingUnit): number | null {
  const v = unit === "HOUR" ? rates.hourlyRateCents : unit === "DAY" ? rates.dailyRateCents : rates.monthlyRateCents;
  return v && v > 0 ? v : null;
}

export function availableUnits(rates: Rates): BookingUnit[] {
  return (["HOUR", "DAY", "MONTH"] as const).filter((u) => rateFor(rates, u) !== null);
}

/** Price a booking for a unit and quantity, using the owner's plan. */
export function computeQuote(rates: Rates, unit: BookingUnit, quantity: number, ownerPlan: Plan): Quote {
  const unitPriceCents = rateFor(rates, unit);
  if (unitPriceCents === null) throw new Error(`This space is not offered by the ${unit.toLowerCase()}`);
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive whole number");

  const subtotalCents = unitPriceCents * quantity;
  // GST (18%) applies to the platform's own fees on both sides; the rental price itself is the owner's.
  const renterFeeCents = Math.round(subtotalCents * RENTER_FEE_RATE);
  const renterGstCents = Math.round(renterFeeCents * PLATFORM_GST_RATE);
  const commissionRate = COMMISSION_RATE[ownerPlan];
  const ownerCommissionCents = Math.round(subtotalCents * commissionRate);
  const commissionGstCents = Math.round(ownerCommissionCents * PLATFORM_GST_RATE);

  return {
    unit,
    quantity,
    unitPriceCents,
    subtotalCents,
    renterFeeCents,
    renterGstCents,
    totalCents: subtotalCents + renterFeeCents + renterGstCents,
    ownerCommissionCents,
    commissionGstCents,
    ownerPayoutCents: subtotalCents - ownerCommissionCents - commissionGstCents,
    commissionRate,
  };
}

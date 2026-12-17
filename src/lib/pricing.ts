import type { BookingUnit, Plan } from "@prisma/client";
import { COMMISSION_RATE, RENTER_FEE_RATE } from "./constants";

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
  totalCents: number;
  ownerCommissionCents: number;
  ownerPayoutCents: number;
  commissionRate: number;
};

export function rateFor(rates: Rates, unit: BookingUnit): number | null {
  const v = unit === "HOUR" ? rates.hourlyRateCents : unit === "DAY" ? rates.dailyRateCents : rates.monthlyRateCents;
  return v && v > 0 ? v : null;
}

export function availableUnits(rates: Rates): BookingUnit[] {
  return (["HOUR", "DAY", "MONTH"] as const).filter((u) => rateFor(rates, u) !== null);
}

export function computeQuote(rates: Rates, unit: BookingUnit, quantity: number, ownerPlan: Plan): Quote {
  const unitPriceCents = rateFor(rates, unit);
  if (unitPriceCents === null) throw new Error(`This space is not offered by the ${unit.toLowerCase()}`);
  if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive whole number");

  const subtotalCents = unitPriceCents * quantity;
  const renterFeeCents = Math.round(subtotalCents * RENTER_FEE_RATE);
  const commissionRate = COMMISSION_RATE[ownerPlan];
  const ownerCommissionCents = Math.round(subtotalCents * commissionRate);

  return {
    unit,
    quantity,
    unitPriceCents,
    subtotalCents,
    renterFeeCents,
    totalCents: subtotalCents + renterFeeCents,
    ownerCommissionCents,
    ownerPayoutCents: subtotalCents - ownerCommissionCents,
    commissionRate,
  };
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AvailabilityCalendar } from "./availability-calendar";
import { computeQuote, availableUnits, type Rates } from "@/lib/pricing";
import { UNIT_LABEL } from "@/lib/constants";
import { cn, formatMoney, minutesToLabel } from "@/lib/utils";
import type { BookingUnit } from "@prisma/client";

type Slot = { startMinute: number; available: boolean };

export function BookingWidget({
  spaceId,
  slug,
  rates,
  currency,
  minHours,
  capacity,
}: {
  spaceId: string;
  slug: string;
  rates: Rates;
  currency: string;
  minHours: number;
  capacity: number;
}) {
  const router = useRouter();
  const units = availableUnits(rates);
  const [unit, setUnit] = useState<BookingUnit>(units[0]);
  const [date, setDate] = useState<string>();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [closeMinute, setCloseMinute] = useState<number | null>(null);
  const [startMinute, setStartMinute] = useState<number>();
  const [quantity, setQuantity] = useState(unit === "HOUR" ? minHours : 1);
  const [guests, setGuests] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    setStartMinute(undefined);
    setQuantity(unit === "HOUR" ? minHours : 1);
    setError(undefined);
  }, [unit, minHours]);

  useEffect(() => {
    if (unit !== "HOUR" || !date) return;
    let cancelled = false;
    fetch(`/api/spaces/${spaceId}/availability?date=${date}`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled) { setSlots(d.slots ?? []); setCloseMinute(d.closeMinute); setStartMinute(undefined); } })
      .catch(() => { if (!cancelled) { setSlots([]); setError("Could not load times. Check your connection and pick the date again."); } });
    return () => { cancelled = true; };
  }, [date, unit, spaceId, refresh]);

  // Longest run of consecutive free hours from the chosen start, so the duration picker never offers a conflict.
  const maxHours = useMemo(() => {
    if (startMinute === undefined) return 0;
    let n = 0;
    for (let m = startMinute; slots.find((s) => s.startMinute === m && s.available); m += 60) n++;
    return Math.min(n, closeMinute ? Math.floor((closeMinute - startMinute) / 60) : n, 12);
  }, [slots, startMinute, closeMinute]);

  const quote = useMemo(() => {
    try { return computeQuote(rates, unit, quantity, "FREE"); } catch { return null; }
  }, [rates, unit, quantity]);

  const ready = !!date && quote && (unit !== "HOUR" || (startMinute !== undefined && quantity <= maxHours && quantity >= minHours));

  async function submit() {
    if (!date || !ready) return;
    setBusy(true);
    setError(undefined);
    const startAt = new Date(`${date}T00:00:00.000Z`);
    if (unit === "HOUR" && startMinute !== undefined) startAt.setUTCMinutes(startMinute);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spaceId, unit, quantity, startAt: startAt.toISOString(), guests, purpose: purpose || undefined }),
    }).catch(() => null);
    if (!res) {
      setBusy(false);
      setError("Could not reach SpaceShare. Check your connection and try again.");
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) return router.push(`/login?next=${encodeURIComponent(`/spaces/${slug}`)}`);
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Could not create booking");
      setRefresh((n) => n + 1);
      return;
    }
    router.push(data.url);
  }

  return (
    <div className="card space-y-5 p-5 shadow-lg" id="book">
      <div>
        <p className="text-sm text-slate-500">From</p>
        <p className="text-2xl font-bold text-ink">
          {formatMoney(rates.hourlyRateCents ?? rates.dailyRateCents ?? rates.monthlyRateCents ?? 0, currency)}
          <span className="text-base font-normal text-slate-500"> / {UNIT_LABEL[units[0]].singular}</span>
        </p>
      </div>

      {units.length > 1 && (
        <div role="tablist" aria-label="Rent by" className="grid grid-flow-col gap-1 rounded-xl bg-slate-100 p-1">
          {units.map((u) => (
            <button key={u} role="tab" aria-selected={unit === u} onClick={() => setUnit(u)} className={cn("rounded-lg py-2 text-sm font-semibold transition", unit === u ? "bg-white text-brand-800 shadow-sm" : "text-slate-600")}>
              {{ HOUR: "Hourly", DAY: "Daily", MONTH: "Monthly" }[u]}
            </button>
          ))}
        </div>
      )}

      <AvailabilityCalendar spaceId={spaceId} selected={date} onSelect={setDate} refreshKey={refresh} />

      {unit === "HOUR" && date && (
        <div>
          <p className="label">Start time</p>
          {slots.length === 0 ? (
            <p className="text-sm text-slate-500">No slots on this day.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {slots.map((s) => (
                <button key={s.startMinute} disabled={!s.available} onClick={() => { setStartMinute(s.startMinute); setQuantity(minHours); }} className={cn("rounded-lg border px-2 py-2 text-sm transition", s.available ? (startMinute === s.startMinute ? "border-brand-600 bg-brand-600 font-semibold text-white" : "border-slate-200 hover:border-brand-400") : "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through")}>
                  {minutesToLabel(s.startMinute)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {(unit !== "HOUR" || startMinute !== undefined) && date && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="qty">{unit === "HOUR" ? "Hours" : unit === "DAY" ? "Days" : "Months"}</label>
            {unit === "HOUR" ? (
              <select id="qty" className="input" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                {Array.from({ length: Math.max(maxHours - minHours + 1, 0) }, (_, i) => minHours + i).map((h) => <option key={h} value={h}>{h} hour{h > 1 ? "s" : ""}</option>)}
              </select>
            ) : (
              <input id="qty" type="number" min={1} max={unit === "DAY" ? 90 : 12} className="input" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))} />
            )}
          </div>
          <div>
            <label className="label" htmlFor="guests">Guests</label>
            <input id="guests" type="number" min={1} max={capacity} className="input" value={guests} onChange={(e) => setGuests(Math.min(capacity, Math.max(1, Number(e.target.value) || 1)))} />
          </div>
          <div className="col-span-2">
            <label className="label" htmlFor="purpose">What will you use it for? <span className="font-normal text-slate-400">(optional)</span></label>
            <input id="purpose" className="input" maxLength={300} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Team workshop" />
          </div>
        </div>
      )}

      {quote && date && (
        <dl className="space-y-2 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between"><dt>{formatMoney(quote.unitPriceCents, currency)} × {quantity} {quantity === 1 ? UNIT_LABEL[unit].singular : UNIT_LABEL[unit].plural}</dt><dd>{formatMoney(quote.subtotalCents, currency)}</dd></div>
          <div className="flex justify-between"><dt>Service fee</dt><dd>{formatMoney(quote.renterFeeCents, currency)}</dd></div>
          <div className="flex justify-between"><dt>GST (18% on service fee)</dt><dd>{formatMoney(quote.renterGstCents, currency)}</dd></div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-ink"><dt>Total</dt><dd>{formatMoney(quote.totalCents, currency)}</dd></div>
        </dl>
      )}

      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button className="btn-primary w-full" disabled={!ready || busy} onClick={submit}>
        {busy ? "Reserving…" : date ? "Reserve & pay securely" : "Select a date"}
      </button>
      <p className="text-center text-xs text-slate-500">You won&apos;t be charged until checkout. Free cancellation up to 24 hours before start.</p>
    </div>
  );
}

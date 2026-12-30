"use client";

import { useActionState, useState } from "react";
import { MapPinned } from "lucide-react";
import { AMENITIES, CATEGORIES } from "@/lib/constants";
import type { FormState } from "@/app/actions/auth";

export type SpaceDefaults = {
  title?: string; description?: string; category?: string; address?: string; city?: string; region?: string; country?: string;
  pincode?: string | null; lat?: number; lng?: number; capacity?: number; areaSqft?: number | null; amenities?: string[]; images?: string[]; rules?: string | null;
  hourlyRateCents?: number | null; dailyRateCents?: number | null; monthlyRateCents?: number | null; minHours?: number;
};

const rupees = (c?: number | null) => (c ? String(c / 100) : "");

export function SpaceForm({ action, defaults = {}, submitLabel }: { action: (s: FormState, fd: FormData) => Promise<FormState>; defaults?: SpaceDefaults; submitLabel: string }) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [geo, setGeo] = useState<{ lat?: number; lng?: number; city?: string; region?: string; country?: string; pincode?: string }>({});
  const [geoMsg, setGeoMsg] = useState<string>();
  const [address, setAddress] = useState(defaults.address ?? "");
  const err = (k: string) => state?.fieldErrors?.[k]?.[0];
  const Err = ({ k }: { k: string }) => (err(k) ? <p className="mt-1 text-xs text-red-600">{err(k)}</p> : null);

  async function lookup() {
    setGeoMsg("Looking up…");
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(address)}`);
    const d = await res.json();
    if (!res.ok) return setGeoMsg(d.error ?? "Lookup failed");
    setGeo(d);
    setGeoMsg(`Pinned: ${d.lat.toFixed(4)}, ${d.lng.toFixed(4)}`);
  }

  const val = <T,>(k: keyof typeof geo, fallback: T) => (geo[k] !== undefined && geo[k] !== "" ? (geo[k] as unknown as T) : fallback);

  return (
    <form action={formAction} className="space-y-8">
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.error}</p>}

      <fieldset className="card space-y-4 p-6">
        <legend className="px-1 text-lg font-semibold text-ink">Basics</legend>
        <div>
          <label className="label" htmlFor="title">Listing title</label>
          <input id="title" name="title" className="input" defaultValue={defaults.title} placeholder="e.g. Bright boardroom in Koramangala" required />
          <Err k="title" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-1">
            <label className="label" htmlFor="category">Type</label>
            <select id="category" name="category" className="input" defaultValue={defaults.category ?? "MEETING_ROOM"}>
              {Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="capacity">Capacity (people)</label>
            <input id="capacity" name="capacity" type="number" min={1} className="input" defaultValue={defaults.capacity ?? 4} required />
            <Err k="capacity" />
          </div>
          <div>
            <label className="label" htmlFor="areaSqft">Area (sq ft)</label>
            <input id="areaSqft" name="areaSqft" type="number" min={1} className="input" defaultValue={defaults.areaSqft ?? ""} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={5} className="input" defaultValue={defaults.description} placeholder="What makes this space great? Who is it ideal for?" required />
          <Err k="description" />
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-6">
        <legend className="px-1 text-lg font-semibold text-ink">Location</legend>
        <div>
          <label className="label" htmlFor="address">Street address</label>
          <div className="flex gap-2">
            <input id="address" name="address" className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="12, Sector 62, Noida" required />
            <button type="button" onClick={lookup} className="btn-secondary shrink-0"><MapPinned size={16} />Find on map</button>
          </div>
          {geoMsg && <p className="mt-1 text-xs text-slate-500">{geoMsg}</p>}
          <Err k="address" />
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div><label className="label" htmlFor="city">City</label><input key={geo.city} id="city" name="city" className="input" defaultValue={val("city", defaults.city ?? "")} required /><Err k="city" /></div>
          <div><label className="label" htmlFor="region">State / region</label><input key={geo.region} id="region" name="region" className="input" defaultValue={val("region", defaults.region ?? "")} required /><Err k="region" /></div>
          <div>
            <label className="label" htmlFor="pincode">PIN code</label>
            <input key={geo.pincode} id="pincode" name="pincode" inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} className="input" defaultValue={val("pincode", defaults.pincode ?? "")} placeholder="201309" required />
            <Err k="pincode" />
          </div>
          <input type="hidden" name="country" value="IN" />
          <div className="grid grid-cols-2 gap-2">
            <div><label className="label" htmlFor="lat">Lat</label><input key={geo.lat} id="lat" name="lat" type="number" step="any" className="input" defaultValue={val("lat", defaults.lat ?? "")} required /></div>
            <div><label className="label" htmlFor="lng">Lng</label><input key={geo.lng} id="lng" name="lng" type="number" step="any" className="input" defaultValue={val("lng", defaults.lng ?? "")} required /></div>
          </div>
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-6">
        <legend className="px-1 text-lg font-semibold text-ink">Pricing</legend>
        <p className="text-sm text-slate-600">Set one or more rates in rupees (₹). Leave a field empty to not offer that option.</p>
        <div className="grid gap-4 sm:grid-cols-4">
          <div><label className="label" htmlFor="hourlyRateCents">Per hour</label><input id="hourlyRateCents" name="hourlyRateCents" type="number" min={1} step="0.01" className="input" defaultValue={rupees(defaults.hourlyRateCents)} /><Err k="hourlyRateCents" /></div>
          <div><label className="label" htmlFor="dailyRateCents">Per day</label><input id="dailyRateCents" name="dailyRateCents" type="number" min={1} step="0.01" className="input" defaultValue={rupees(defaults.dailyRateCents)} /></div>
          <div><label className="label" htmlFor="monthlyRateCents">Per month</label><input id="monthlyRateCents" name="monthlyRateCents" type="number" min={1} step="0.01" className="input" defaultValue={rupees(defaults.monthlyRateCents)} /></div>
          <div><label className="label" htmlFor="minHours">Min. hours</label><input id="minHours" name="minHours" type="number" min={1} max={12} className="input" defaultValue={defaults.minHours ?? 1} /></div>
        </div>
      </fieldset>

      <fieldset className="card space-y-4 p-6">
        <legend className="px-1 text-lg font-semibold text-ink">Photos, amenities &amp; rules</legend>
        <div>
          <label className="label" htmlFor="images">Photo URLs (one per line, first is the cover)</label>
          <textarea id="images" name="images" rows={4} className="input font-mono text-xs" defaultValue={defaults.images?.join("\n")} placeholder="https://images.unsplash.com/photo-…" required />
          <Err k="images" />
        </div>
        <div>
          <p className="label">Amenities</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {AMENITIES.map((a) => (
              <label key={a} className="flex items-center gap-2 text-sm"><input type="checkbox" name="amenities" value={a} defaultChecked={defaults.amenities?.includes(a)} className="h-4 w-4 rounded border-slate-300 text-brand-600" />{a}</label>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="rules">House rules <span className="font-normal text-slate-400">(included in the rental agreement)</span></label>
          <textarea id="rules" name="rules" rows={3} className="input" defaultValue={defaults.rules ?? ""} />
        </div>
      </fieldset>

      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : submitLabel}</button>
    </form>
  );
}

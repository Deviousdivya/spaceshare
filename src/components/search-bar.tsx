"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Crosshair } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { STATES } from "@/lib/india";
import { placeLabel, placeParams } from "@/lib/locations/search-url";
import type { Suggestion } from "@/lib/locations/types";
import { readState, rememberPlace, rememberState } from "@/lib/recent-places";
import { LocationAutocomplete } from "./location-autocomplete";

/** Value of the state field for a nationwide search. */
const ALL = "ALL";

export type SearchBarValues = { q?: string; state?: string; city?: string; area?: string; near?: string; category?: string; lat?: string; lng?: string };

export function SearchBar({ initial = {}, compact = false }: { initial?: SearchBarValues; compact?: boolean }) {
  const router = useRouter();
  const label = placeLabel(initial);
  const [state, setState] = useState(initial.state ?? (label ? ALL : ""));
  const [text, setText] = useState(label);
  const [category, setCategory] = useState(initial.category ?? "");
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(initial.lat && initial.lng && !initial.near ? { lat: initial.lat, lng: initial.lng } : null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [searching, startSearch] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const stateSelect = useRef<HTMLSelectElement>(null);
  const locked = state === "";

  // Follow the URL, so removing a filter also updates the search bar.
  const url = JSON.stringify(initial);
  const [shown, setShown] = useState(url);
  if (shown !== url) {
    setShown(url);
    setState((current) => initial.state ?? (label ? ALL : current));
    setText(label);
    setCategory(initial.category ?? "");
    setCoords(initial.lat && initial.lng && !initial.near ? { lat: initial.lat, lng: initial.lng } : null);
  }

  // Returning visitors start in the state they last searched.
  useEffect(() => {
    const saved = readState();
    if (saved) setState((current) => current || saved);
  }, []);

  function chooseState() {
    stateSelect.current?.focus();
    try {
      stateSelect.current?.showPicker?.();
    } catch {
      // Some browsers only open the list from a direct click; focusing it is enough.
    }
  }

  // Press "/" anywhere outside a form field to start a search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      e.preventDefault();
      (locked ? stateSelect : input).current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [locked]);

  function changeState(next: string) {
    setState(next);
    setText("");
    rememberState(next);
    // The location box unlocks on the next render.
    if (next) setTimeout(() => input.current?.focus(), 0);
  }

  function locate() {
    // A second press turns "near me" off again.
    if (coords) return setCoords(null);
    if (!navigator.geolocation) return setLocationError("This browser cannot share your location. Choose a state and city instead.");
    setLocationError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocationError("We could not get your location. Allow location access, or choose a state and city instead.");
      },
      { timeout: 8000 },
    );
  }

  function go(place: Record<string, string>) {
    const p = new URLSearchParams(place);
    if (category) p.set("category", category);
    // A chosen landmark already carries coordinates, which win over "near me".
    if (coords && !p.has("lat")) {
      p.set("lat", coords.lat);
      p.set("lng", coords.lng);
    }
    startSearch(() => router.push(`/spaces${p.size ? `?${p}` : ""}`));
  }

  function pick(s: Suggestion) {
    rememberPlace(s);
    rememberState(s.state);
    setState(s.state);
    setText(placeLabel(s.type === "locality" ? { area: s.name, city: s.city } : { city: s.name }));
    go(placeParams(s));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const typed = text.trim();
    // Unchanged text keeps the precise place it came from; anything else is a keyword search.
    if (typed && typed === label && state === (initial.state ?? ALL)) {
      const keep = (["state", "city", "area", "near", "q"] as const).flatMap((k) => (initial[k] ? [[k, initial[k]]] : []));
      if (initial.near && initial.lat && initial.lng) keep.push(["lat", initial.lat], ["lng", initial.lng]);
      return go(Object.fromEntries(keep));
    }
    go({ ...(state && state !== ALL ? { state } : {}), ...(typed ? { q: typed } : {}) });
  }

  return (
    <div className="w-full">
      <form onSubmit={submit} role="search" className={`flex w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg lg:flex-row lg:items-center ${compact ? "" : "lg:p-2.5"}`}>
        <select ref={stateSelect} value={state} onChange={(e) => changeState(e.target.value)} aria-label="State" className="rounded-xl border-0 bg-brand-50 px-3 py-2.5 text-sm font-semibold text-brand-900 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:w-44">
          <option value="" disabled>Select state</option>
          <option value={ALL}>All India</option>
          {[...STATES].sort().map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <LocationAutocomplete ref={input} state={state === ALL ? "" : state} locked={locked} value={text} onChange={setText} onPick={pick} onLockedClick={chooseState} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Space type" className="rounded-xl border-0 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none lg:w-44">
          <option value="">All space types</option>
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <option key={key} value={key}>{c.label}</option>
          ))}
        </select>
        <button type="button" onClick={locate} className={`btn ${coords ? "bg-brand-50 text-brand-800" : "btn-secondary"}`} aria-pressed={!!coords}>
          <Crosshair size={16} className={locating ? "animate-spin" : ""} />
          {coords ? "Near me ✓" : "Near me"}
        </button>
        <button className="btn-primary" disabled={searching}>{searching ? "Searching…" : "Search"}</button>
      </form>
      {locationError && <p role="alert" className="mt-2 px-2 text-sm text-red-700">{locationError}</p>}
    </div>
  );
}

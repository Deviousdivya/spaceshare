"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Crosshair, Search } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export function SearchBar({ initial = {}, compact = false }: { initial?: { q?: string; category?: string; lat?: string; lng?: string }; compact?: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState(initial.q ?? "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [coords, setCoords] = useState<{ lat: string; lng: string } | null>(initial.lat && initial.lng ? { lat: initial.lat, lng: initial.lng } : null);
  const [locating, setLocating] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // Press "/" anywhere outside a form field to jump to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function locate() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ lat: p.coords.latitude.toFixed(5), lng: p.coords.longitude.toFixed(5) });
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 },
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (category) p.set("category", category);
    if (coords) {
      p.set("lat", coords.lat);
      p.set("lng", coords.lng);
    }
    router.push(`/spaces${p.size ? `?${p}` : ""}`);
  }

  return (
    <form onSubmit={submit} role="search" className={`flex w-full flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg sm:flex-row sm:items-center ${compact ? "" : "sm:p-2.5"}`}>
      <div className="flex flex-1 items-center gap-2 px-3">
        <Search size={18} className="shrink-0 text-slate-400" />
        <input
          ref={input}
          aria-keyshortcuts="/"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="City, area or keyword (e.g. Koramangala, cloud kitchen)"
          aria-label="Search spaces"
          className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
        />
      </div>
      <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Space type" className="rounded-xl border-0 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none sm:w-48">
        <option value="">All space types</option>
        {Object.entries(CATEGORIES).map(([key, c]) => (
          <option key={key} value={key}>{c.label}</option>
        ))}
      </select>
      <button type="button" onClick={locate} className={`btn ${coords ? "bg-brand-50 text-brand-800" : "btn-secondary"}`} aria-pressed={!!coords}>
        <Crosshair size={16} className={locating ? "animate-spin" : ""} />
        {coords ? "Near me ✓" : "Near me"}
      </button>
      <button className="btn-primary">Search</button>
    </form>
  );
}

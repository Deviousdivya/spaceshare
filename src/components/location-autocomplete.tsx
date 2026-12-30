"use client";

import { forwardRef, useEffect, useId, useState } from "react";
import { Building2, History, Landmark, Loader2, MapPin, Search, X } from "lucide-react";
import type { PlaceType, Suggestion } from "@/lib/locations/types";
import { readRecentPlaces } from "@/lib/recent-places";
import { Highlight } from "./highlight";

const GROUPS: Record<PlaceType, { heading: string; icon: typeof MapPin }> = {
  city: { heading: "Cities", icon: Building2 },
  locality: { heading: "Areas & sectors", icon: MapPin },
  landmark: { heading: "Landmarks", icon: Landmark },
};

type Props = {
  /** A state name, or "" for all of India. */
  state: string;
  locked: boolean;
  value: string;
  onChange: (value: string) => void;
  onPick: (suggestion: Suggestion) => void;
  onLockedClick: () => void;
};

export const LocationAutocomplete = forwardRef<HTMLInputElement, Props>(function LocationAutocomplete(
  { state, locked, value, onChange, onPick, onLockedClick },
  ref,
) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ q: string; items: Suggestion[]; failed?: boolean }>({ q: "", items: [] });
  const [recent, setRecent] = useState<Suggestion[]>([]);
  const q = value.trim();

  useEffect(() => {
    if (!open || locked) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ q });
        if (state) params.set("state", state);
        const res = await fetch(`/api/locations/suggest?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { suggestions: Suggestion[] };
        setResult({ q, items: data.suggestions });
        setActive(-1);
        setLoading(false);
      } catch {
        if (controller.signal.aborted) return;
        setResult({ q, items: [], failed: true });
        setLoading(false);
      }
    }, q ? 150 : 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, state, open, locked]);

  // With an empty box, lead with what was searched before, then popular cities.
  const history = q ? [] : recent.filter((s) => !state || s.state === state);
  const items = [...history, ...result.items.filter((s) => !history.some((h) => h.type === s.type && h.name === s.name && h.state === s.state))];
  const expanded = open && !locked && (items.length > 0 || (!loading && result.q === q && q !== ""));

  function pick(s: Suggestion) {
    setOpen(false);
    onPick(s);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      if (!items.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      // -1 is the input itself, so the arrows cycle through it.
      const next = ((active + 1 + step + items.length + 1) % (items.length + 1)) - 1;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && expanded && active >= 0) {
      e.preventDefault();
      pick(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="relative flex flex-1 items-center gap-2 px-3">
      {loading && open ? <Loader2 size={18} className="shrink-0 animate-spin text-slate-400" /> : <Search size={18} className="shrink-0 text-slate-400" />}
      <input
        ref={ref}
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        aria-keyshortcuts="/"
        aria-label="City, area or landmark"
        autoComplete="off"
        readOnly={locked}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onClick={() => (locked ? onLockedClick() : setOpen(true))}
        onFocus={() => {
          setRecent(readRecentPlaces());
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        placeholder={locked ? "First choose a state" : "City, area or landmark"}
        className="w-full min-w-0 bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 read-only:cursor-pointer"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Clear location" className="shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X size={14} />
        </button>
      )}

      {expanded && (
        <div className="absolute left-0 right-0 top-full z-30 mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xl sm:min-w-96">
          {items.length === 0 ? (
            <p role="status" className="px-4 py-3 text-sm text-slate-600">
              {result.failed ? "Suggestions are unavailable right now." : <>No place matches “{q}”{state && ` in ${state}`}.</>} Press Enter to search listings.
            </p>
          ) : (
            <ul id={listId} role="listbox" aria-label="Place suggestions" className="max-h-[min(30rem,60vh)] overflow-y-auto py-1">
              {items.map((s, i) => {
                const { heading, icon: Icon } = GROUPS[s.type];
                const group = i < history.length ? "Recent searches" : q ? heading : "Popular cities";
                const previous = i === 0 ? "" : i - 1 < history.length ? "Recent searches" : q ? GROUPS[items[i - 1].type].heading : "Popular cities";
                const RowIcon = i < history.length ? History : Icon;
                return (
                  <li key={`${s.type}-${s.state}-${s.city}-${s.name}`} role="presentation">
                    {group !== previous && <p role="presentation" className="px-4 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{group}</p>}
                    <div
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={i === active}
                      // Keep focus in the input so the list does not close before the click lands.
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseMove={() => i !== active && setActive(i)}
                      onClick={() => pick(s)}
                      className={`flex cursor-pointer items-center gap-3 px-4 py-2 ${i === active ? "bg-brand-50" : ""}`}
                    >
                      <RowIcon size={16} className="shrink-0 text-slate-400" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-slate-900"><Highlight text={s.name} query={q} /></span>
                        <span className="block truncate text-xs text-slate-500">
                          {s.kind ? `${s.kind} · ` : ""}{s.type === "city" ? s.state : `${s.city}, ${s.state}`}
                        </span>
                      </span>
                      {i >= history.length && s.count > 0 && <span className="chip shrink-0">{s.count} space{s.count === 1 ? "" : "s"}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
});

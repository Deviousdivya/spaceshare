"use client";

import { useEffect, useId, useState } from "react";
import { STATES } from "@/lib/india";
import type { Suggestion } from "@/lib/locations/types";

/** State first, then a city picked from that state, so listings are searchable under one spelling. */
export function LocationFields({ defaultState = "", defaultCity = "", stateError, cityError }: { defaultState?: string; defaultCity?: string; stateError?: string; cityError?: string }) {
  const listId = useId();
  const [state, setState] = useState((STATES as readonly string[]).includes(defaultState) ? defaultState : "");
  const [city, setCity] = useState(defaultCity);
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    if (!state) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/locations/suggest?${new URLSearchParams({ state, q: city })}`, { signal: controller.signal });
        const data = (await res.json()) as { suggestions?: Suggestion[] };
        setOptions((data.suggestions ?? []).filter((s) => s.type === "city").map((s) => s.name));
      } catch {
        // The field still accepts free text if suggestions cannot be loaded.
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [state, city]);

  return (
    <>
      <div>
        <label className="label" htmlFor="region">State / UT</label>
        <select
          id="region"
          name="region"
          className="input"
          value={state}
          onChange={(e) => {
            setState(e.target.value);
            setCity("");
            setOptions([]);
          }}
          required
        >
          <option value="" disabled>Select state</option>
          {[...STATES].sort().map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {stateError && <p className="mt-1 text-xs text-red-600">{stateError}</p>}
      </div>
      <div>
        <label className="label" htmlFor="city">City</label>
        <input id="city" name="city" className="input" list={listId} value={city} onChange={(e) => setCity(e.target.value)} placeholder={state ? "Start typing…" : "First choose a state"} disabled={!state} autoComplete="off" required />
        <datalist id={listId}>{options.map((o) => <option key={o} value={o} />)}</datalist>
        {cityError && <p className="mt-1 text-xs text-red-600">{cityError}</p>}
      </div>
    </>
  );
}

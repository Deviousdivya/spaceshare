"use client";

import { useState, useTransition } from "react";
import { blockDateAction, saveAvailabilityAction, unblockDateAction } from "@/app/actions/spaces";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const toTime = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const fromTime = (t: string, end = false) => { const [h, m] = t.split(":").map(Number); const v = h * 60 + m; return end && v === 0 ? 1440 : v; };

type Rule = { weekday: number; openMinute: number; closeMinute: number };

export function AvailabilityEditor({ spaceId, rules, blocked }: { spaceId: string; rules: Rule[]; blocked: { id: string; date: string; reason: string | null }[] }) {
  const [state, setState] = useState(() => DAYS.map((_, weekday) => {
    const r = rules.find((x) => x.weekday === weekday);
    return { weekday, on: !!r, open: toTime(r?.openMinute ?? 540), close: toTime((r?.closeMinute ?? 1020) % 1440) };
  }));
  const [msg, setMsg] = useState<string>();
  const [pending, start] = useTransition();
  const [blockDate, setBlockDate] = useState("");
  const [reason, setReason] = useState("");

  const save = () => start(async () => {
    try {
      await saveAvailabilityAction(spaceId, state.filter((d) => d.on).map((d) => ({ weekday: d.weekday, openMinute: fromTime(d.open), closeMinute: fromTime(d.close, true) })));
      setMsg("Opening hours saved");
    } catch (e) { setMsg((e as Error).message); }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-5">
        <h3 className="mb-4 text-base font-semibold">Weekly opening hours</h3>
        <ul className="space-y-2">
          {state.map((d, i) => (
            <li key={d.weekday} className="flex items-center gap-3 text-sm">
              <label className="flex w-28 items-center gap-2"><input type="checkbox" checked={d.on} onChange={(e) => setState((s) => s.map((x, j) => (j === i ? { ...x, on: e.target.checked } : x)))} className="h-4 w-4 rounded text-brand-600" />{DAYS[d.weekday]}</label>
              <input aria-label={`${DAYS[d.weekday]} opens`} type="time" disabled={!d.on} value={d.open} onChange={(e) => setState((s) => s.map((x, j) => (j === i ? { ...x, open: e.target.value } : x)))} className="input !w-auto !py-1.5" />
              <span>to</span>
              <input aria-label={`${DAYS[d.weekday]} closes`} type="time" disabled={!d.on} value={d.close} onChange={(e) => setState((s) => s.map((x, j) => (j === i ? { ...x, close: e.target.value } : x)))} className="input !w-auto !py-1.5" />
            </li>
          ))}
        </ul>
        <button className="btn-primary mt-4" disabled={pending} onClick={save}>Save hours</button>
        {msg && <p className="mt-2 text-sm text-slate-600" role="status">{msg}</p>}
      </div>

      <div className="card p-5">
        <h3 className="mb-4 text-base font-semibold">Blocked dates</h3>
        <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (blockDate) start(async () => { await blockDateAction(spaceId, blockDate, reason); setBlockDate(""); setReason(""); }); }}>
          <input type="date" aria-label="Date to block" required value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className="input !w-auto" />
          <input placeholder="Reason (optional)" value={reason} onChange={(e) => setReason(e.target.value)} className="input flex-1" />
          <button className="btn-secondary" disabled={pending}>Block</button>
        </form>
        <ul className="mt-4 space-y-2">
          {blocked.length === 0 && <li className="text-sm text-slate-500">No blocked dates. Block holidays or maintenance days here.</li>}
          {blocked.map((b) => (
            <li key={b.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
              <span><strong>{b.date}</strong>{b.reason && <span className="text-slate-500"> · {b.reason}</span>}</span>
              <button className="text-red-600 hover:underline" onClick={() => start(() => unblockDateAction(spaceId, b.id))}>Remove</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

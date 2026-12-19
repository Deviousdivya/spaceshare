"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "open" | "full" | "closed" | "past";

export function AvailabilityCalendar({
  spaceId,
  selected,
  onSelect,
  refreshKey = 0,
}: {
  spaceId: string;
  selected?: string;
  onSelect?: (dateKey: string) => void;
  refreshKey?: number;
}) {
  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getUTCFullYear(), m: today.getUTCMonth() });
  const [days, setDays] = useState<Record<string, Status> | null>(null);

  useEffect(() => {
    let cancelled = false;
    setDays(null);
    fetch(`/api/spaces/${spaceId}/availability?month=${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}`)
      .then((r) => r.json())
      .then((d) => !cancelled && setDays(d.days ?? {}))
      .catch(() => !cancelled && setDays({}));
    return () => { cancelled = true; };
  }, [spaceId, cursor, refreshKey]);

  const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
  const total = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
  const label = first.toLocaleString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
  const cells = [...Array(first.getUTCDay()).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  const step = (d: number) => setCursor((c) => { const n = new Date(Date.UTC(c.y, c.m + d, 1)); return { y: n.getUTCFullYear(), m: n.getUTCMonth() }; });

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => step(-1)} className="btn-ghost !p-2" aria-label="Previous month"><ChevronLeft size={16} /></button>
        <p className="text-sm font-semibold text-ink" aria-live="polite">{label}</p>
        <button type="button" onClick={() => step(1)} className="btn-ghost !p-2" aria-label="Next month"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="py-1">{d}</span>)}
        {cells.map((d, i) => {
          if (d === null) return <span key={`b${i}`} />;
          const key = `${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
          const status: Status = days?.[key] ?? "closed";
          const selectable = !!onSelect && status === "open";
          return (
            <button
              key={key}
              type="button"
              disabled={!selectable}
              onClick={() => onSelect?.(key)}
              aria-label={`${key}: ${status}`}
              aria-pressed={selected === key}
              className={cn(
                "aspect-square rounded-lg text-sm transition",
                days === null && "animate-pulse bg-slate-100 text-transparent",
                status === "open" && (selected === key ? "bg-brand-600 font-semibold text-white" : "bg-brand-50 font-medium text-brand-900 hover:bg-brand-100"),
                status === "full" && "bg-red-50 text-red-300 line-through",
                (status === "closed" || status === "past") && "text-slate-300",
                !selectable && "cursor-default",
              )}
            >
              {d}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1"><i className="h-3 w-3 rounded bg-brand-100" />Available</span>
        <span className="inline-flex items-center gap-1"><i className="h-3 w-3 rounded bg-red-100" />Fully booked</span>
        <span className="inline-flex items-center gap-1"><i className="h-3 w-3 rounded bg-slate-100" />Closed</span>
      </div>
    </div>
  );
}

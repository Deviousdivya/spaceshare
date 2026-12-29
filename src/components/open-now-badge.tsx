"use client";

import { useEffect, useState } from "react";
import { openStatus, type HoursRule, type OpenStatus } from "@/lib/open-now";
import { cn } from "@/lib/utils";

/** Rendered after mount so the pre-rendered page never shows a stale or mismatched status. */
export function OpenNowBadge({ rules }: { rules: HoursRule[] }) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(openStatus(rules));
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, [rules]);

  if (!status) return null;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", status.open ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600")}>
      <span className={cn("h-1.5 w-1.5 rounded-full", status.open ? "bg-emerald-500" : "bg-slate-400")} aria-hidden />
      {status.label}
    </span>
  );
}

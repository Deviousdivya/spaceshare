import Link from "next/link";
import type { BookingView } from "@/lib/booking-tabs";
import { cn } from "@/lib/utils";

export function BookingTabs({ basePath, view, counts }: { basePath: string; view: BookingView; counts: Record<BookingView, number> }) {
  return (
    <nav aria-label="Booking period" className="mb-4 inline-flex gap-1 rounded-xl bg-slate-100 p-1">
      {(["upcoming", "past"] as const).map((v) => (
        <Link key={v} href={v === "past" ? `${basePath}?view=past` : basePath} aria-current={view === v ? "page" : undefined} className={cn("rounded-lg px-4 py-1.5 text-sm font-semibold", view === v ? "bg-white text-brand-800 shadow-sm" : "text-slate-600")}>
          {v === "past" ? "Past" : "Upcoming"} ({counts[v]})
        </Link>
      ))}
    </nav>
  );
}

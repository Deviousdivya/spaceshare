import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";
import { formatMoney, formatVenueDateTime } from "@/lib/utils";
import { StatusBadge } from "./status-badge";

type Row = {
  code: string; status: string; startAt: Date; endAt: Date; totalCents: number; ownerPayoutCents: number; currency: string;
  space: { title: string; category: keyof typeof CATEGORIES; city: string };
  renter?: { name: string };
};

export function BookingRow({ b, host = false }: { b: Row; host?: boolean }) {
  return (
    <li>
      <Link href={`/bookings/${b.code}`} className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-brand-300">
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink">{b.space.title}</p>
          <p className="text-sm text-slate-500">{formatVenueDateTime(b.startAt)} → {formatVenueDateTime(b.endAt, { dateStyle: undefined })}</p>
          {host && b.renter && <p className="text-xs text-slate-500">Renter: {b.renter.name}</p>}
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-ink">{formatMoney(host ? b.ownerPayoutCents : b.totalCents, b.currency)}{host && <span className="font-normal text-slate-400"> payout</span>}</span>
          <StatusBadge status={b.status} />
        </div>
      </Link>
    </li>
  );
}

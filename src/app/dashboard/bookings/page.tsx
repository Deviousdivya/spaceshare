import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { runMaintenance } from "@/lib/bookings";
import { BookingRow } from "@/components/booking-row";
import { BookingTabs } from "@/components/booking-tabs";
import { parseBookingView, splitBookings } from "@/lib/booking-tabs";

export default async function HostBookingsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const view = parseBookingView((await searchParams).view);
  const user = await requireUser("/dashboard/bookings");
  await runMaintenance();
  const bookings = await db.booking.findMany({
    where: { space: { ownerId: user.id }, status: { not: "EXPIRED" } },
    orderBy: { startAt: "desc" },
    take: 100,
    include: { space: { select: { title: true, category: true, city: true } }, renter: { select: { name: true } } },
  });
  const groups = splitBookings(bookings);
  const shown = groups[view];
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold">Hosting requests &amp; bookings</h1><a href="/api/host/export" className="btn-secondary">Export CSV</a></div>
      <BookingTabs basePath="/dashboard/bookings" view={view} counts={{ upcoming: groups.upcoming.length, past: groups.past.length }} />
      {shown.length ? <ul className="space-y-3">{shown.map((b) => <BookingRow key={b.id} b={b} host />)}</ul> : <p className="card p-8 text-center text-slate-500">{bookings.length ? `No ${view} bookings.` : "No bookings at your spaces yet."}</p>}
    </div>
  );
}

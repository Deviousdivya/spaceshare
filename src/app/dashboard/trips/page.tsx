import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { runMaintenance } from "@/lib/bookings";
import { BookingRow } from "@/components/booking-row";
import { BookingTabs } from "@/components/booking-tabs";
import { parseBookingView, splitBookings } from "@/lib/booking-tabs";

export default async function TripsPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const view = parseBookingView((await searchParams).view);
  const user = await requireUser("/dashboard/trips");
  await runMaintenance();
  const bookings = await db.booking.findMany({ where: { renterId: user.id }, orderBy: { startAt: "desc" }, take: 100, include: { space: { select: { title: true, category: true, city: true } } } });
  const groups = splitBookings(bookings);
  const shown = groups[view];
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My bookings</h1>
      <BookingTabs basePath="/dashboard/trips" view={view} counts={{ upcoming: groups.upcoming.length, past: groups.past.length }} />
      {shown.length ? <ul className="space-y-3">{shown.map((b) => <BookingRow key={b.id} b={b} />)}</ul> : <p className="card p-8 text-center text-slate-500">{bookings.length ? `No ${view} bookings.` : "You haven't booked a space yet."}</p>}
    </div>
  );
}

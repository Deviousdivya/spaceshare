import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { runMaintenance } from "@/lib/bookings";
import { BookingRow } from "@/components/booking-row";

export default async function TripsPage() {
  const user = await requireUser("/dashboard/trips");
  await runMaintenance();
  const bookings = await db.booking.findMany({ where: { renterId: user.id }, orderBy: { startAt: "desc" }, take: 100, include: { space: { select: { title: true, category: true, city: true } } } });
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">My bookings</h1>
      {bookings.length ? <ul className="space-y-3">{bookings.map((b) => <BookingRow key={b.id} b={b} />)}</ul> : <p className="card p-8 text-center text-slate-500">You haven&apos;t booked a space yet.</p>}
    </div>
  );
}

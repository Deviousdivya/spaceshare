import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { isDateKey, isMonthKey } from "@/lib/date-keys";
import { expireStaleHolds, loadSchedule } from "@/lib/bookings";
import { hourlySlots, monthStatus } from "@/lib/booking-rules";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const url = new URL(req.url);
  const month = url.searchParams.get("month"); // YYYY-MM
  const date = url.searchParams.get("date"); // YYYY-MM-DD

  const space = await db.space.findFirst({ where: { id, status: "PUBLISHED" }, select: { id: true, minHours: true } });
  if (!space) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await expireStaleHolds(space.id);

  if (month && isMonthKey(month)) {
    const [y, m] = month.split("-").map(Number);
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end = new Date(Date.UTC(y, m, 1));
    const schedule = await loadSchedule(space.id, { start, end }, space.minHours);
    return NextResponse.json({ days: monthStatus(y, m - 1, schedule) }, { headers: { "Cache-Control": "no-store" } });
  }

  if (date && isDateKey(date)) {
    const start = new Date(`${date}T00:00:00.000Z`);
    const end = new Date(start.getTime() + 86_400_000);
    const schedule = await loadSchedule(space.id, { start, end }, space.minHours);
    const rule = schedule.rules.find((r) => r.weekday === start.getUTCDay());
    return NextResponse.json(
      { slots: hourlySlots(date, schedule), closeMinute: rule?.closeMinute ?? null, minHours: space.minHours },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json({ error: "Provide ?month=YYYY-MM or ?date=YYYY-MM-DD" }, { status: 400 });
}

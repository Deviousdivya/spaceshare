import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { toDateKey } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bookings = await db.booking.findMany({
    where: { space: { ownerId: user.id }, status: { in: ["CONFIRMED", "COMPLETED", "CANCELLED"] } },
    orderBy: { startAt: "desc" },
    take: 5000,
    include: { space: { select: { title: true } }, renter: { select: { name: true } } },
  });
  const rows = [
    ["Code", "Space", "Renter", "Start (venue time)", "End (venue time)", "Unit", "Quantity", "Status", "Rental", "Commission", "GST on commission", "Net payout", "Currency"],
    ...bookings.map((b) => [b.code, b.space.title, b.renter.name, b.startAt.toISOString(), b.endAt.toISOString(), b.unit, b.quantity, b.status, b.subtotalCents / 100, b.ownerCommissionCents / 100, b.commissionGstCents / 100, b.ownerPayoutCents / 100, b.currency]),
  ];
  return new NextResponse(toCsv(rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="spaceshare-bookings-${toDateKey(new Date())}.csv"`, "Cache-Control": "no-store" },
  });
}

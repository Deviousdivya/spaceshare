import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { siteUrl } from "@/lib/constants";
import { bookingToIcs } from "@/lib/ics";

export const dynamic = "force-dynamic";

/** Downloads a confirmed booking as an .ics file. Only the renter and the host can fetch it. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await db.booking.findUnique({ where: { code }, include: { space: { select: { title: true, address: true, city: true, region: true, ownerId: true } } } });
  if (!b || (b.renterId !== user.id && b.space.ownerId !== user.id)) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (b.status !== "CONFIRMED" && b.status !== "COMPLETED") return NextResponse.json({ error: "Only confirmed bookings can be added to a calendar" }, { status: 409 });
  const body = bookingToIcs({ code: b.code, title: b.space.title, address: b.space.address, city: b.space.city, region: b.space.region, startAt: b.startAt, endAt: b.endAt, url: `${siteUrl()}/bookings/${b.code}` });
  return new NextResponse(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="spaceshare-${b.code}.ics"`, "Cache-Control": "private, no-store" },
  });
}

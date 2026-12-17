import { NextResponse } from "next/server";
import { runMaintenance } from "@/lib/bookings";

export const dynamic = "force-dynamic";

/** Invoked by Vercel Cron (see vercel.json). Releases expired holds and completes finished bookings. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await runMaintenance());
}

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { paymentMode } from "@/lib/payments";
import { emailEnabled } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "up", payments: paymentMode(), email: emailEnabled(), commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local" });
  } catch {
    return NextResponse.json({ status: "degraded", database: "down" }, { status: 503 });
  }
}

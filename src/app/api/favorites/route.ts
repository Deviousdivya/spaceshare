import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
const body = z.object({ spaceId: z.string().min(1) });

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ids: [] });
  const rows = await db.favorite.findMany({ where: { userId: user.id }, select: { spaceId: true } });
  return NextResponse.json({ ids: rows.map((r) => r.spaceId) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Log in to save spaces" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const space = await db.space.findFirst({ where: { id: parsed.data.spaceId, status: "PUBLISHED" }, select: { id: true } });
  if (!space) return NextResponse.json({ error: "Space not found" }, { status: 404 });
  await db.favorite.upsert({
    where: { userId_spaceId: { userId: user.id, spaceId: space.id } },
    create: { userId: user.id, spaceId: space.id },
    update: {},
  });
  return NextResponse.json({ saved: true });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  await db.favorite.deleteMany({ where: { userId: user.id, spaceId: parsed.data.spaceId } });
  return NextResponse.json({ saved: false });
}

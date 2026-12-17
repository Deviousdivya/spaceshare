import { NextResponse } from "next/server";
import { getCurrentUser, planOf } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(
    { user: { id: user.id, name: user.name, email: user.email, plan: planOf(user), role: user.role } },
    { headers: { "Cache-Control": "no-store" } },
  );
}

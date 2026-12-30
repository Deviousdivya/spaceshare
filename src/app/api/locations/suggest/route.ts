import { NextResponse } from "next/server";
import { STATES } from "@/lib/india";
import { suggestPlaces } from "@/lib/locations/suggest";
import { rateLimit } from "@/lib/rate-limit";
import { listingPlaces } from "@/lib/spaces";

/** Public type-ahead for the search box: GET /api/locations/suggest?q=noi&state=Uttar+Pradesh */
export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!rateLimit(`suggest:${ip}`, 240, 60_000)) return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const params = new URL(req.url).searchParams;
  const state = params.get("state") || undefined;
  if (state && !(STATES as readonly string[]).includes(state)) return NextResponse.json({ error: "Unknown state" }, { status: 400 });

  // Suggestions still work if the database is briefly unavailable; only the counts are lost.
  const listings = await listingPlaces().catch(() => []);
  const suggestions = suggestPlaces({ q: (params.get("q") ?? "").slice(0, 80), state, listings });
  return NextResponse.json({ suggestions }, { headers: { "Cache-Control": "public, max-age=60, s-maxage=300" } });
}

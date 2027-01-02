import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

/** Server-side proxy to OpenStreetMap Nominatim so listing owners can pin an address. */
export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!rateLimit(`geo:${user.id}`, 20, 60_000)) return NextResponse.json({ error: "Too many lookups" }, { status: 429 });

  const q = new URL(req.url).searchParams.get("q")?.trim();
  if (!q || q.length < 4) return NextResponse.json({ error: "Enter a fuller address" }, { status: 400 });

  const res = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=1&countrycodes=in&q=${encodeURIComponent(q)}`, {
    headers: { "User-Agent": "SpaceShare/1.0 (marketplace geocoder)", "Accept-Language": "en" },
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: "Geocoder unavailable" }, { status: 502 });
  const [hit] = (await res.json()) as Array<{ lat: string; lon: string; address?: Record<string, string> }>;
  if (!hit) return NextResponse.json({ error: "Address not found" }, { status: 404 });
  const a = hit.address ?? {};
  return NextResponse.json({
    lat: Number(hit.lat),
    lng: Number(hit.lon),
    city: a.city ?? a.town ?? a.village ?? a.municipality ?? "",
    region: a.state ?? a.region ?? "",
    country: (a.country_code ?? "in").toUpperCase(),
    pincode: (a.postcode ?? "").replace(/\s/g, ""),
  });
}

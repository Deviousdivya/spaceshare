# SpaceShare

**A marketplace for renting unused business space** — meeting rooms, commercial kitchens, studios, storage and warehouses — by the hour, day or month.

Owners list spare space and earn from it. Renters discover space near them, check a live availability calendar, sign a digital agreement and pay online.

**Live:** https://spaceshare-lac.vercel.app

## Features

| Area | What's built |
| --- | --- |
| Listings | Owners create/edit/publish/pause listings with photos, amenities, house rules and hourly / daily / monthly pricing |
| Availability | Weekly opening hours, blackout dates and a month calendar with per-day status; hourly slot picker |
| Booking | Hourly, daily and monthly bookings; 15-minute payment hold; **double-booking is impossible** (Postgres exclusion constraint + validation) |
| Discovery | Full-text-style search, category/city landing pages, price/capacity filters, **location-based search** (bounding box + Haversine) with "near me" and an OpenStreetMap map |
| Location type-ahead | Choose a state, then type: cities, localities (including Noida sectors) and landmarks appear with listing counts, recent searches and old names such as Bangalore or Gurgaon |
| Agreements | A rental agreement is generated for every booking, hashed (SHA-256) and e-signed by renter and owner |
| Payments | Razorpay (UPI, cards, net banking, wallets) with signature-verified checkout + webhooks when keys are set; otherwise a clearly-labelled sandbox checkout. Refund policy: full refund >24h before start |
| Revenue | All prices in ₹. Renters pay an 8% service fee; owners pay 12% commission (5% on **Premium**, ₹999/mo); 18% GST on both platform fees. Premium owners also get priority placement |
| Management | Saved spaces, renter trips, host bookings, earnings chart, payment history, reviews & ratings |
| Email | Booking confirmations, cancellations and 24h reminders via Resend (optional) |
| Admin | `/admin` platform revenue and booking overview |
| SEO | Server-rendered + ISR pages, per-page metadata & canonicals, JSON-LD (`LocalBusiness`, `BreadcrumbList`, `WebSite`), sitemap, robots, OG image |

## Tech stack

Next.js 15 (App Router, React 19, TypeScript) · PostgreSQL · Prisma · Tailwind CSS v4 · Zod · Razorpay · Leaflet/OpenStreetMap · Vitest · Docker · GitHub Actions · Vercel

## Architecture & scalability

- **Stateless app tier** — JWT session cookie (`jose`), no server affinity; scales horizontally on Vercel/containers.
- **Postgres as the source of truth** — money, bookings and agreements are relational; constraints (`EXCLUDE USING gist` on `tsrange`, check constraints) enforce invariants that application code can race past.
- **ISR for public pages** — home, category, city and space pages are cached and revalidated; only availability, booking and dashboards are dynamic.
- **Indexed queries** — `(status, city)`, `(status, category)`, `(status, lat, lng)`, `(spaceId, startAt, endAt)`; geo search prunes by bounding box before exact distance.
- **Idempotent payments** — webhook and sandbox paths share one `confirmBookingPayment`; late payments after hold expiry are refunded automatically.
- **Background hygiene** — a daily cron (`/api/cron/maintenance`) expires stale holds and completes finished bookings; holds are also expired lazily on read.
- **Connection pooling** — use a pooled `DATABASE_URL` (e.g. Neon) and a direct `DIRECT_URL` for migrations.
- Rate limiting is per-instance in memory (documented in `src/lib/rate-limit.ts`); swap for Redis/Upstash for a global limit.

All booking times are **venue wall-clock times stored as UTC**, so a booking never shifts with the viewer's timezone.

## Place data

`src/data/in-places.json` holds 6,400+ towns, 1,700+ neighbourhoods and 8,700+ landmarks from [GeoNames](https://www.geonames.org) (CC BY 4.0). Business localities for the launch cities are maintained in `src/lib/locations/curated.ts`. To refresh the gazetteer:

```bash
curl -O https://download.geonames.org/export/dump/IN.zip && unzip IN.zip
npx tsx scripts/build-places.ts IN.txt
```

## Run locally

```bash
cp .env.example .env              # set AUTH_SECRET
docker compose up -d db           # PostgreSQL on :5434
npm install
npx prisma migrate deploy
npm run db:seed                   # 32 demo spaces across 6 cities
npm run dev
```

Demo logins (seed data): `renter@spaceshare.demo` or `maya@spaceshare.demo` (Premium host) — password `Passw0rd!demo`.

## Made for India

- **Currency & tax:** all amounts in ₹ (stored in paise, shown with lakh/crore grouping). 18% GST on the renter service fee and owner commission is itemised on every booking.
- **Payments:** Razorpay (UPI, cards, net banking, wallets). With no keys the app runs in **sandbox mode** and says so on the checkout page.
- **Locations:** 36 states/UTs, 12 launch cities, 6-digit PIN validation, listings must be inside India, address lookup restricted to India, India-centred maps. Times are IST.
- **Compliance:** Indian-law rental licence with IT Act e-signature, DPDP-aligned privacy policy, grievance redressal page, optional GSTIN on profiles.

> Owner payouts are **recorded** per booking (`ownerPayoutCents`) but not yet transferred automatically — RazorpayX / Route is the next step once the business is onboarded.

## Production readiness

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for environments, release flow and rollback, and [SECURITY.md](SECURITY.md) for the security model.

## Scripts

`npm run dev` · `build` · `test` · `typecheck` · `lint` · `db:migrate` · `db:deploy` · `db:seed` · `db:studio`

## Project layout

```
prisma/            schema, migrations (incl. exclusion constraint), seed
src/lib/           booking-rules, pricing, geo, bookings service, payments, agreements, auth
src/app/           routes: discovery, space pages, dashboard, checkout, API, SEO files
src/components/    UI (cards, calendar, booking widget, forms, map)
```

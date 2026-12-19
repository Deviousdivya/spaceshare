# Deployment runbook

## Environments
| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Postgres URL used at runtime (Neon pooler) |
| `DIRECT_URL` | Direct URL used by `prisma migrate deploy` |
| `AUTH_SECRET` | ≥32 random chars; signs session cookies |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for SEO, sitemap and Stripe redirects |
| `CRON_SECRET` | Authorises `/api/cron/maintenance` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Enable live UPI/card/net banking payments (otherwise sandbox checkout) |
| `PLATFORM_GSTIN`, `COMPANY_*`, `GRIEVANCE_OFFICER_*`, `SUPPORT_EMAIL` | Operator details on invoices and legal pages |
| `RESEND_API_KEY`, `EMAIL_FROM` | Enable transactional email |
| `NEXT_PUBLIC_DEMO_MODE` | Shows demo credentials on the login page |

## Release flow
1. Open a PR → CI (typecheck, lint, tests, build against Postgres) and a Vercel **preview** run. Previews skip migrations and are `noindex`.
2. Merge to `main` → Vercel production build runs `prisma migrate deploy`, then `next build`.
3. Verify `GET /api/health` returns `{"status":"ok","database":"up"}`.

> Previews currently share the production database. For fully isolated previews, create a Neon branch per preview and set `DATABASE_URL`/`DIRECT_URL` for the Preview environment.

## Rollback
Redeploy the previous Vercel deployment (instant). Migrations are additive; if a migration must be reverted, write a new forward migration.

## Operations
- Daily cron (`vercel.json`) expires stale payment holds, completes finished bookings and sends 24h reminders.
- Promote an admin: `npm run admin:grant -- user@example.com`; admin dashboard at `/admin`.
- Go-live payments: complete Razorpay KYC, set the three Razorpay variables, and add a webhook to `/api/webhooks/razorpay` for `payment.captured` and `order.paid` using the same secret as `RAZORPAY_WEBHOOK_SECRET`.
- Premium is a one-off 30-day purchase (₹999 + GST). Auto-renewing mandates would use Razorpay Subscriptions/e-mandate.
- Owner payouts are recorded per booking; automate with RazorpayX / Route once the business is onboarded.

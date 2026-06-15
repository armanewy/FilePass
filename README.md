# FilePass

FilePass is paid-file fulfillment for Stripe sellers. Sellers keep Stripe Payment Links or Checkout, while FilePass handles private file delivery, expiring download links, webhook logs, buyer emails, and resend support.

## Current Implementation

- Next.js app shell with seller dashboard, product setup flow, order log, admin view, and buyer delivery page.
- Stripe webhook route at `/api/webhooks/stripe/[sellerId]` with signature verification and `checkout.session.completed` fulfillment logic.
- Download route at `/api/download/[token]` that validates a delivery token and signs a Cloudflare R2 object URL when R2 credentials are configured.
- Drizzle schema and Supabase-ready migration covering sellers, products, assets, Stripe events, orders, entitlements, download links, email events, and audit logs.
- Local/demo repository adapters so the app can build before Supabase is connected.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment

The local demo UI works without live services. Real fulfillment needs:

- `DATABASE_URL` from Supabase Postgres.
- `STRIPE_SECRET_KEY` and per-seller webhook secrets.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`.
- `RESEND_API_KEY` and `FILEPASS_FROM_EMAIL`.
- `NEXT_PUBLIC_APP_URL`, normally managed by Vercel.

## Integration Point

The code is now at the point where Supabase and Vercel integrations are needed for live auth, persistent seller data, deployed webhook URLs, and production environment variables. Until then, the app uses demo data and optional service adapters.

## Useful Commands

```bash
npm run typecheck
npm test
npm run build
```

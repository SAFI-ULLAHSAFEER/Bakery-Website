# Shawarma Bab-Alyemen — Customer Retention & Loyalty Platform

A complete full-stack customer retention platform for Shawarma Bab-Alyemen (Port Louis, Mauritius): public multilingual website, QR registration, combined stamps + points loyalty, in-store POS, customer portal (PWA), and an admin dashboard with marketing tools.

## Stack

- Next.js 16 (App Router, server actions, Turbopack) · React 19 · TypeScript
- Tailwind CSS v4 (`@theme` tokens) with custom brand palette
- Prisma 6 + PostgreSQL
- Custom HMAC sessions (httpOnly cookies), bcrypt, zod
- EN / FR / AR with RTL (custom typed dictionaries)
- `qrcode` / `qrcode.react` / `@zxing/browser` (rotating customer QR + camera scanner)
- Recharts (admin revenue chart), sandbox adapters for Juice / WhatsApp / SMS / email

## Feature map

| Area | What is included |
| --- | --- |
| Public site | Home, menu + product pages, offers, loyalty explainer, about, contact + map, privacy/terms, EN/FR/AR + RTL, advance order date/time slots (up to 7 days) |
| Acquisition | Counter QR per branch (`/register?b=PL01&s=…` HMAC), referral links `?ref=CODE`, welcome reward on first order |
| Loyalty | 1 stamp + configurable points per verified order, 10 stamps → free bread, welcome/birthday/referral rewards, 90-day expiry with automated 7-day reminders, ledgers and balance guards |
| Customer portal | Dashboard, stamp card, rewards, orders, rotating QR (60 s), profile/password, installable PWA |
| POS | Staff login, camera QR scan, mobile/ID lookup, cart, coupon/reward redemption, cash/card/Juice sandbox, printable receipt with signup QR |
| Admin | KPIs + chart, orders & refunds, customers + balance adjustments, reward rules, coupons, campaigns (one-time or weekly Mon/Fri auto-send), QR downloads, staff & roles, branches, monthly reports + CSV (orders, customers, rewards), outbox, audit log, loyalty settings |
| Jobs | `/api/cron/daily` (expiry + birthday + expiry reminders + scheduled campaigns) and `/api/cron/retention` (secured by `CRON_SECRET`, scheduled in `vercel.json`; individual endpoints also remain for manual runs) |
| Providers | Sandbox by default; live mode requires client credentials (see below) |

## Local setup

```bash
npm install
cp .env.example .env      # fill DATABASE_URL + SESSION_SECRET + QR_SECRET
npm run setup             # prisma generate + db push + seed
npm run dev               # http://localhost:3000
```

### Database options

- **PostgreSQL (recommended)** — e.g. Neon/Supabase/local Postgres:
  `DATABASE_URL="postgresql://user:pass@host:5432/bakery"`
- **Embedded PGlite** (no Postgres service needed, handy on locked-down machines):
  ```bash
  npm run db:embedded       # terminal 1 — serves Postgres wire protocol on :5436
  # .env: postgresql://postgres@127.0.0.1:5436/postgres?connection_limit=3&pool_timeout=30&pgbouncer=true
  npx prisma db push && npm run db:seed
  ```

The QR secret and session secret must be 32+ random characters. `APP_URL` is used in QR links and metadata.

## Demo accounts

| Role | Login | Password |
| --- | --- | --- |
| Owner (admin) | `owner@babalyemen.mu` | `Owner#2026` |
| Staff (POS) | `staff@babalyemen.mu` | `Staff#2026` |
| Customer | `+23057123456` | `Demo#2026` |

Staff sign in at `/staff/login`; customers at `/en/login`. Owner can reach `/admin`; staff permissions are enforced server-side from `lib/auth/rbac.ts`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run db:push` / `db:seed` / `setup` | Prisma schema + demo data |
| `npm run db:embedded` | Embedded PGlite socket server |
| `npm run email:test [to@example.com]` | Verify Gmail SMTP login and send a test email |
| `node --env-file=.env --import tsx scripts/smoke.ts` | Loyalty/POS/QR smoke test (order → reward → refund → rotating QR) |

## Integrations

- **Payments**: `PAYMENT_MODE=sandbox` auto-approves every charge. `live` requires `JUICE_CLIENT_ID`/`JUICE_CLIENT_SECRET`; the live Juice checkout is intentionally not implemented in this build (clear error is thrown) — add the merchant integration in `lib/providers/index.ts` when credentials exist.
- **Messaging**: `MESSAGING_MODE=sandbox` writes every notification to the admin Outbox as `SENT` with a provider reference. `live` requires `WHATSAPP_ACCESS_TOKEN` / `SMS_API_KEY`; email uses free Gmail SMTP through Nodemailer (`GMAIL_USER` + `GMAIL_APP_PASSWORD`). Missing credentials mark that channel `SKIPPED`; email send failures are stored as `FAILED` with the provider error.
- **Email (free Gmail SMTP)**: sign in to the bakery Gmail account, enable 2-Step Verification, then create an App Password at <https://myaccount.google.com/apppasswords> and put it in `GMAIL_APP_PASSWORD` (never commit it). Free Gmail allows roughly 500 recipients/day, which is enough for order, reward and campaign emails at this scale. Run `npm run email:test` after adding the password to confirm the login and delivery.
- **Online payment**: cash/card are settled at pickup; Juice sandbox marks orders paid immediately.

## Deployment (Vercel) — free tier

Everything runs in one Vercel project: Next.js hosts the public site, customer portal, staff POS, admin dashboard **and** the backend (server actions + API route handlers). The only external service needed is a hosted PostgreSQL database.

1. **Database — Neon free** (via Vercel Dashboard → Storage → Neon, or neon.tech). Copy the pooled connection string as `DATABASE_URL` (append `?sslmode=require` if missing).
2. **Secrets** — generate with `openssl rand -hex 32`: `SESSION_SECRET`, `QR_SECRET`; any random string for `CRON_SECRET`.
3. **Env vars** — in the Vercel project set: `DATABASE_URL`, `SESSION_SECRET`, `QR_SECRET`, `CRON_SECRET`, `APP_URL` (final domain), `PAYMENT_MODE=sandbox`, `MESSAGING_MODE=sandbox`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `EMAIL_FROM_NAME`, and the `NEXT_PUBLIC_*` business details from `.env.example`. Set `MESSAGING_MODE=live` once the email App Password is in place.
4. **Schema + demo data** — from a machine with the production URL in the environment:
   `DATABASE_URL="<neon-url>" npx prisma db push`
   `DATABASE_URL="<neon-url>" npm run db:seed` (optional, for demo accounts)
5. **Deploy** — import the repo in Vercel (or `npx vercel --prod`). The build runs `prisma generate && next build`.
6. **Crons** — `vercel.json` registers two Hobby-compatible jobs: `/api/cron/daily` (reward/points expiry + birthdays) and `/api/cron/retention` (monthly snapshot). Set `CRON_SECRET`.
7. **Post-deploy** — set `APP_URL` to the production domain, redeploy, then download counter QR codes from Admin → QR.

Vercel Hobby is free for this scope (personal/demo project); Neon free plan covers the database. For commercial use on Vercel, check the Hobby fair-use terms or upgrade to Pro. Live Juice/WhatsApp/SMS integrations still require the client's provider accounts.

## Verified in this build

- `npm run typecheck` and `npm run build` pass.
- Public pages render in EN/FR/AR (RTL), admin/portal/POS pages render behind valid sessions.
- Service smoke test passes: award 1 stamp + points, 10th stamp auto-reward, idempotent duplicate order, balance adjustment, refund reversal, rotating QR accept/reject.
- Not tested against real Juice/WhatsApp/SMS/email accounts (sandbox only), and camera scanning requires a browser/device with camera permission.

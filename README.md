# Book-store — Digital Library & Online Bookstore

A responsive, Arabic-first (RTL) web application for a Jordanian bookstore, built from the
[Software Requirements Specification](docs/SRS.md): corporate website, book catalog,
editorial content, e-commerce (cart, checkout, COD/bank transfer, orders, inventory),
customer accounts, and a role-based admin dashboard.

**Currency:** Jordanian Dinar (JOD), stored internally as integer **fils** (1 JOD = 1000 fils) so
prices and order totals never suffer floating-point rounding.

## Quick start

The app uses **PostgreSQL + Prisma** (no Supabase). For local development a Postgres instance is
provided via Docker Compose:

```bash
cp .env.example .env        # DATABASE_URL matches docker-compose.yml
docker compose up -d        # PostgreSQL 16 on localhost:5432
npm install
npm run db:deploy           # apply Prisma migrations
npm run db:seed             # load demo users, catalog and sample orders
npm run dev
```

Open `http://localhost:3000`.

```bash
npm run typecheck   # TypeScript check
npm run build       # Production build
npm run start       # Production server (set ALLOW_HTTP_COOKIES=true for plain HTTP locally)
```

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@alofoq-books.jo` | `Admin@1234` |
| Staff / Order Manager | `staff@alofoq-books.jo` | `Staff@1234` |
| Customer | `customer@alofoq-books.jo` | `Customer@1234` |

Sample coupon codes: `AFOQ10` (10% off from 20 JOD), `READER5` (5 JOD off from 30 JOD).

## Features

**Public website** (`src/app/(site)/`)
- Homepage: hero, trust bar, categories, featured books, promo banner, new arrivals, bestsellers, articles, about preview, newsletter.
- Catalog: search (Arabic-normalized: alef/ya/ta-marbuta/harakat), category, price range, availability, sorting, pagination.
- Book details: full metadata, cover, discount, stock, quantity selector, add to cart / buy now, related books, JSON-LD `Book` structured data.
- Editorial section: articles with categories, SEO metadata, and related books.
- About, Contact (form + phone + WhatsApp + map link), Newsletter.

**E-commerce**
- Guest and authenticated carts with stock validation, coupon discounts, free-shipping progress.
- Mobile-first checkout with a free country/city delivery field (worldwide shipping), COD / bank transfer, saved addresses.
- Atomic order creation: a Prisma interactive transaction simultaneously inserts the order with
  **historical title/author/price snapshots**, decrements stock, writes `inventory_movements`,
  increments coupon usage, and clears the cart.
- Order statuses: Pending → Confirmed → Processing → Shipped → Delivered (or Cancelled, which
  restores stock and logs a `CANCEL_RESTORE` movement).
- Order tracking by order number with phone verification; account order history.

**Admin dashboard** (`src/app/admin/`)
- Overview: revenue, orders, pending/completed, customers, books, low stock, 14-day sales chart, recent orders.
- Books (CRUD, archive, cover style or image upload, discounts, flags, publication), Categories,
  Inventory (manual adjustments + movement log), Orders (search, status, payment status, internal notes),
  Customers (search, order totals, disable accounts), Articles (drafts/publish/schedule, SEO, related books),
  Settings (brand, contact, shipping, payment toggles, SEO).
- Role-based access: `ADMIN` has full access; `STAFF` (Order Manager) can access overview, orders,
  and customers only. Every protected page and Server Action enforces authorization server-side.

## Architecture

| Layer | Implementation |
| --- | --- |
| Frontend | Next.js 15 App Router, React 19, TypeScript, Tailwind CSS |
| Arabic typography | Self-hosted IBM Plex Sans Arabic + Amiri (`@fontsource`, no external font CDN) |
| Backend | Next.js Server Actions + Route Handlers (`/api/upload`, `/api/uploads/[name]`) |
| Database | PostgreSQL 16 via Prisma (`prisma/schema.prisma`, migrations in `prisma/migrations/`), local instance in `docker-compose.yml`; client in `src/lib/prisma.ts` using the `@prisma/adapter-pg` driver adapter |
| Authentication | scrypt password hashing with random salt, HMAC-free hashed session tokens in HTTP-only cookies |
| Security | Zod validation, server-side RBAC, rate limiting, SameSite cookies, Next.js action origin checks, no card data stored |

Key modules: `src/lib/prisma.ts` (Prisma client singleton), `mappers.ts` (Prisma models → app row
shapes), `prisma/seed.ts` (idempotent catalog seed), `auth.ts`, `cart.ts`, `settings.ts`,
`queries.ts`, `format.ts`, `order.ts`, `rate-limit.ts`, and `src/actions/`.

### Database setup (PostgreSQL + Prisma)

The only database is PostgreSQL, accessed through Prisma — there is no SQLite fallback and no
Supabase dependency. All data access lives in `src/lib/` (`prisma.ts`, `queries.ts`, `cart.ts`,
`auth.ts`, `settings.ts`, `rate-limit.ts`) and `src/actions/`; monetary values stay integer fils
(columns `*_fils`) exactly as before.

**Local development**

```bash
docker compose up -d        # or any PostgreSQL 16 you already run
cp .env.example .env        # DATABASE_URL=postgresql://bookstore:change-me@localhost:5432/bookstore
npm run db:deploy           # prisma migrate deploy — applies prisma/migrations/*
npm run db:seed             # demo accounts + catalog (see table above)
npm run db:studio           # optional: browse the database in Prisma Studio
```

**Production (e.g. Vercel)** — create any hosted PostgreSQL (Neon, Railway, self-hosted, …) and set
two environment variables in the project:
- `DATABASE_URL` — the runtime connection string (may be pooled, e.g. Neon's `-pooler` host).
- `DIRECT_URL` — the **direct**, non-pooled connection string. `prisma migrate deploy` uses it
  (via `directUrl` in the schema) because migrations need a session-level connection to take the
  Postgres advisory lock; against a pooled URL the build fails with P1002 ("Timed out trying to
  acquire a postgres advisory lock"). On Neon, `DIRECT_URL` is the same string as `DATABASE_URL`
  with `-pooler` removed from the host name.

Vercel builds run the `vercel-build` script (`scripts/vercel-build.sh`: migrate → seed →
`next build`, with retries on the migrate step), so the schema is migrated automatically on every
deploy. If `DIRECT_URL` is not set, the script derives it from `DATABASE_URL` (Neon `-pooler`
hosts are rewritten to their direct host; other pooled URLs get `?pgbouncer=true`)
and the demo catalog is seeded once (the seed no-ops afterwards). Remove `prisma db seed` from
`vercel-build` once real data replaces the demo catalog. `postinstall` runs `prisma generate`
automatically.
Note: when `DATABASE_URL` uses a connection pooler (PgBouncer-style), append
`?pgbouncer=true&connection_limit=1` to it for the runtime client.

**Schema changes** — edit `prisma/schema.prisma`, run `npm run db:migrate` (creates a migration),
and commit the generated SQL under `prisma/migrations/`.

Move uploaded files from `data/uploads` to object storage (e.g. ImageKit or S3) for multi-instance
deployments and update the `/api/upload` handler.

## SEO & Security

- Dynamic titles/descriptions, Open Graph metadata, canonical URLs, `sitemap.xml`, `robots.txt`,
  and JSON-LD `Book` structured data on book pages.
- Sensitive endpoints rate-limited (login, register, checkout, contact, tracking, uploads).
- Admin mutations validate roles and input on the server; historical order items retain their
  original prices even when book prices change later.

## Business decisions assumed for the MVP

The SRS §14 decisions were not yet confirmed, so the MVP ships with these documented defaults
(editable from **Admin → Settings**):

- Brand: **مكتبة الأفق**, based in Amman, Jordan; Arabic-only RTL interface.
- Shipping: 2.500 JOD flat fee, free above 35.000 JOD, all governorates selectable at checkout.
- Payment: Cash on Delivery enabled, bank transfer configurable, online gateway disabled until a
  Jordanian provider is chosen.
- Accounts optional at checkout (guests can order); registration enables saved addresses and order history.
- Physical branch address and contact details are sample placeholders in settings.
- Reviews, wishlist, loyalty, and automated notifications are intentionally deferred to post-MVP.

## Backups

For PostgreSQL, schedule `pg_dump` daily and store encrypted copies off-site:

```bash
pg_dump "$DATABASE_URL" -Fc -f "backup-$(date +%F).dump"
pg_restore -d "$DATABASE_URL" backup-YYYY-MM-DD.dump   # restore
```

Uploaded book covers live in `data/uploads/` — back them up together with the database dump.

## Agent skills

This repo ships agent skills under `.claude/skills/` and `.agents/skills/`:

- **Matt Pocock's skills** (`github.com/mattpocock/skills`) - engineering and
  productivity workflows: TDD, code review, debugging, domain modelling, spec and
  ticket flows, grilling, and more.
- **UI/UX Pro Max** (`github.com/nextlevelbuilder/ui-ux-pro-max-skill`) - design
  intelligence: 80 searchable styles, 194 product palettes, 74 font pairings,
  UX guidelines, RTL support, and stack-specific guidance (Next.js, Tailwind,
  shadcn/ui, ...).
- **MotionSites Web Builder** (`github.com/Motionsites-AI/claude-skill`) -
  cinematic landing pages and hero sections built from real reference designs.

35 skills in total. Reinstall or update them with:

```bash
bash scripts/install-skills.sh
```

Details, sources and per-skill usage: [`.claude/skills/README.md`](.claude/skills/README.md).

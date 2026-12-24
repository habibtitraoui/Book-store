# Book-store — Digital Library & Online Bookstore

A responsive, Arabic-first (RTL) web application for a Jordanian bookstore, built from the
[Software Requirements Specification](docs/SRS.md): corporate website, book catalog,
editorial content, e-commerce (cart, checkout, COD/bank transfer, orders, inventory),
customer accounts, and a role-based admin dashboard.

**Currency:** Jordanian Dinar (JOD), stored internally as integer **fils** (1 JOD = 1000 fils) so
prices and order totals never suffer floating-point rounding.

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The SQLite database and seed catalog are created automatically on
first request in `data/bookstore.sqlite` (no external database needed for local development).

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
- Mobile-first checkout with Jordanian governorate selector, COD / bank transfer, saved addresses.
- Atomic order creation: `BEGIN IMMEDIATE` transaction simultaneously inserts the order with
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
| Development database | SQLite via Node's built-in `node:sqlite`, WAL mode, immediate transactions |
| Production database target | PostgreSQL — Prisma schema in `prisma/schema.prisma`, compose file in `docker-compose.yml` |
| Authentication | scrypt password hashing with random salt, HMAC-free hashed session tokens in HTTP-only cookies |
| Security | Zod validation, server-side RBAC, rate limiting, SameSite cookies, Next.js action origin checks, no card data stored |

Key modules: `src/lib/db.ts` (schema/transactions), `seed.ts` (idempotent catalog seed), `auth.ts`,
`cart.ts`, `settings.ts`, `queries.ts`, `format.ts`, `order.ts`, `rate-limit.ts`, and `src/actions/`.

### Migrating to PostgreSQL

The Prisma schema mirrors the SQLite tables and data-integrity rules. To move to PostgreSQL:
1. Start Postgres with `docker compose up -d`, set `DATABASE_URL` (see `.env.example`).
2. Provision Prisma (`npx prisma migrate deploy` / `prisma db push`) and replace the `src/lib/db.ts`
   query helpers with a Prisma client, keeping the same service interfaces in `src/lib/*.ts`.
3. Move uploaded files from `data/uploads` to object storage (e.g. ImageKit or S3) and update the
   `/api/upload` handler.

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

## Backups (local/preview)

The database lives at `data/bookstore.sqlite` (and uploaded covers in `data/uploads/`). A simple
online backup can be taken with SQLite's backup API:

```bash
node -e "const {DatabaseSync}=require('node:sqlite'); const src=new DatabaseSync('data/bookstore.sqlite'); src.backup('data/backups/bookstore-' + Date.now() + '.sqlite');"
```

For production PostgreSQL, schedule `pg_dump` daily and store encrypted copies off-site.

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

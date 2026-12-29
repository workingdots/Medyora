# MEDYORA

International healthcare facilitation and medical concierge website. Patients explore medical specialties, browse a verified doctor directory, request appointments, video consultations, quotations and general enquiries. A protected team dashboard manages doctors, specialties, availability, content and incoming requests.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4, Supabase (Postgres + Auth) and Zod.

## Getting started

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. The app expects the environment variables listed under [Database setup](#database-setup) in `.env.local` (or `.env.development.local`).

## Database setup

The app uses a Supabase project for Postgres storage and team authentication.

### 1. Create the Supabase project

Create a project at [supabase.com](https://supabase.com), then copy the project URL, publishable (anon) key and service role key from **Project Settings → API**.

### 2. Apply the schema

Run the initial migration once against the new database:

```bash
supabase db push
# or paste supabase/migrations/20261228000000_initial_schema.sql into the Supabase SQL editor
```

The migration creates every table, constraint, index, row-level security policy and grant used by the app. It is written to be safe to re-run.

### 3. Set the environment variables

| Variable | Where it is used | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server Supabase clients | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server Supabase clients | Publishable / anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only clients, seed script | **Secret.** Never expose to the browser |
| `SUPABASE_URL` | Seed script | Same value as `NEXT_PUBLIC_SUPABASE_URL` |
| `ADMIN_EMAIL` | Seed script (optional) | Defaults to `admin@medyora.in` |
| `ADMIN_PASSWORD` | Seed script (optional) | If omitted, a random password is generated and printed once |

### 4. Seed reference data

```bash
pnpm seed
```

The seed script (`scripts/seed.mjs`) upserts data from `scripts/data/` and is safe to re-run:

- `specialties.json` — specialty pages and categories
- `packages.json` — service packages and travel add-ons
- `site-content.json` — site content sections and the hospital partner record
- `kmc-doctors.json` — doctor profiles and their specialty links
- Admin team member — creates a Supabase Auth user if missing and links it to `admin_users`, printing the generated password on first run

Keep `SUPABASE_SERVICE_ROLE_KEY` available to the script's shell environment; it is not loaded from `.env.local` automatically. To load your local file instead, run `node --env-file=.env.local scripts/seed.mjs`.

### 5. Access model

- Row-level security is enabled on every table. The public site reads only active specialties, published doctors, active packages/add-ons, the active hospital partner and site content.
- Patient records, requests, availability and `admin_users` have no anon/authenticated access and are only read or written by server code using the service role key.
- The team dashboard at `/admin` requires a Supabase Auth session **and** an active row in `admin_users` (see `lib/admin.ts`). Create team members by adding the user in Supabase Auth and inserting a matching `admin_users` row, or by running the seed script for the default admin.

### 6. Resetting content

Re-running `pnpm seed` restores the seed catalog and content values. Seeded rows are matched on natural keys (`slug`, `doctor_code`, `key`) so admin edits to seeded rows will be overwritten for the fields the seed provides.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build |
| `pnpm start` | Run the production build |
| `pnpm seed` | Upsert reference data and the admin account |

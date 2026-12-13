# Daybook

A private daily journal for observing mood, clarity, energy, symptoms, and life context over time.

Not a medical device. Requires sign-in; data lives in **your** Supabase Postgres (row-level security).

## Requirements

- Node 20+
- pnpm
- A Supabase project

## Setup

1. Copy env file and fill in keys:

```bash
cp .env.example .env.local
```

2. In Supabase → SQL → New query, paste and run  
   [`supabase/migrations/20251213000000_initial.sql`](supabase/migrations/20251213000000_initial.sql).

3. Supabase → Authentication → Providers → enable **Email**.

4. For GitHub Pages builds, add repo secrets (Settings → Secrets → Actions):  
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (same values as local).

5. Supabase → Authentication → URL configuration → add site URL:  
   `https://kianaz22.github.io/daybook/` (and `http://localhost:5173` for dev).

## Develop

```bash
cd ~/Projects/daybook
source ~/.nvm/nvm.sh && nvm use 20
pnpm install
pnpm dev
```

## GitHub Pages

Live app: **https://kianaz22.github.io/daybook/**

Deploys on push to `main` when Supabase secrets are set.

## Docs

- [Product spec](docs/PRODUCT_SPEC.md)
- [Roadmap](docs/ROADMAP.md)
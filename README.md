# Daybook

A private, local-first daily journal for observing mood, clarity, energy, symptoms, and life context over time.

Not a medical device. Data stays in your browser until you export it.

## Requirements

- Node 20+
- pnpm

## Develop

```bash
cd ~/Projects/daybook
pnpm install
pnpm dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Build

```bash
pnpm build
pnpm preview
```

## GitHub Pages

Pushes to `main` deploy to **https://kianaz22.github.io/daybook/** (same pattern as [french-learning](https://github.com/kianaz22/french-learning)).

In the repo: **Settings → Pages → Build and deployment → Branch: `gh-pages` / root** (first deploy creates the branch).

Local build matching Pages:

```bash
pnpm build:pages
pnpm preview --base /daybook/
```

## Data

- Stored in IndexedDB (`daybook`)
- Export JSON / CSV from **Data**
- Clearing browser site data deletes the journal unless you exported a backup

## Docs

- [Product spec](docs/PRODUCT_SPEC.md)
- [Roadmap](docs/ROADMAP.md)

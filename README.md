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

## Data

- Stored in IndexedDB (`daybook`)
- Export JSON / CSV from **Data**
- Clearing browser site data deletes the journal unless you exported a backup

## Docs

- [Product spec](docs/PRODUCT_SPEC.md)
- [Roadmap](docs/ROADMAP.md)

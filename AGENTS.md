# Daybook — agent notes

## Product constraints

- Local-first personal journal. No cloud, auth, or AI on journal content unless the user explicitly asks later.
- Non-judgmental UX: no streaks, badges, guilt for missed days, or recovery/relapse labels.
- Not a medical device. Do not add diagnosis, taper advice, or causal claims.
- Prefer calm, readable UI. Avoid purple gradients and gamified chrome.

## Stack

- Vite + React + TypeScript + Tailwind v4 (`@tailwindcss/vite`)
- Dexie (IndexedDB)
- React Router
- Recharts (trends)
- `vite-plugin-pwa` for installability

## Conventions

- One daily entry per `entryDate` (`yyyy-MM-dd`)
- Optional scales stay `null` when skipped — never coerce to `0`
- Charts must show missing days as gaps
- Update `docs/ROADMAP.md` when shipping meaningful features

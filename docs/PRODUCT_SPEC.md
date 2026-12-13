# Daybook — Product Spec

> Private, local-first daily journal for observing mood, mental clarity, energy, physical symptoms, habits, and life events over time. Not a diagnostic tool or treatment app.

## Vision

A calm, mobile-friendly web app for short daily check-ins and understanding patterns across weeks — without judgment, scores, or medical claims.

## Principles

1. **Low friction** — short forms, skip anything, autosave, easy edits.
2. **Non-judgmental** — no streaks, badges, guilt, or good/bad framing.
3. **Multidimensional** — mood is one signal, not the whole story.
4. **Context matters** — timeline events (especially dose changes) sit beside observations.
5. **Privacy first** — data stays on device; collect only what helps.
6. **User ownership** — export anytime; clear data on demand.
7. **Progressive complexity** — useful journal before elaborate analytics.

## Boundaries

The app records observations. It must not diagnose, recommend medication changes, infer causation, or label experience as recovery/relapse.

## Daily check-in

One entry per calendar day.

**Always available**
- Date
- Scales 1–10 (optional): mood, anxiety/tension, mental clarity, energy
- Symptoms with optional severity and note
- Sleep duration + optional quality
- Reflection: “What stood out today?”

**Progressive disclosure**
- Extra scales: emotional stability, interest/curiosity, motivation
- Lifestyle context: alcohol, cannabis, nicotine, exercise, social, medication note for the day

**Symptoms list**
- Dizziness, brain zaps, visual disturbance, headache, muscle tension, nausea, sleep disturbance, palpitations, other

## Other surfaces

- **Calendar** — month view; subtle metric tint; empty days are empty
- **Trends** — charts with gaps for missing days; 7-day averages; timeline markers; symptom frequency
- **Timeline** — medication/appointment/life/routine/other events
- **Data** — JSON backup, CSV export, clear all, about/disclaimer

## Technical

- Vite + React + TypeScript + Tailwind
- IndexedDB via Dexie (local-first, no auth/cloud in v1)
- Recharts for trends
- PWA installable shell

## Explicitly out of scope (v1)

- Cloud sync, accounts, Supabase
- AI interpretation
- Import/merge conflict flows
- Causal analytics
- Gamification / social features

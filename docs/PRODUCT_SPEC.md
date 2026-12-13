# Daybook — Product Spec

> Private daily journal with cloud sync. Not a diagnostic tool or treatment app.

## Vision

Calm, mobile-friendly check-ins and patterns over weeks — without judgment or medical claims.

## Auth & data

- Email + password (Supabase Auth)
- All journal tables use Postgres + **row-level security** (`user_id = auth.uid()`)
- Export JSON/CSV anytime; optional one-time import from old local IndexedDB

## Principles

Low friction, non-judgmental, multidimensional, context via timeline, user ownership of exports, progressive complexity.

## Surfaces

Today · Calendar · Trends · Timeline · Data (export / delete account data)

## Boundaries

No diagnosis, taper advice, causal analytics, gamification, or AI on journal text by default.

## Stack

Vite, React, TypeScript, Tailwind, Supabase, GitHub Pages.
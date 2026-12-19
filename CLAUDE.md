# CLAUDE.md — MatchOps-Manager

Tournament calendar (and later an app) for **joukkueenjohtajat (JoJo)** — Finnish junior football
team managers. Sibling of **matchOps** (the coaches' app, repo VillePajala/MatchOps-Local); same stack:
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 + Supabase + zod, Jest, deployed on Vercel.

**Start here:** `HANDOFF.md` (current status, what to do next, decisions made) → `docs/VISION.md`
(product, phases, monetization) → `data/research/SOURCES.md` (where tournament data comes from).

## Data flow
1. A scheduled Claude run (`RESEARCH_RUN.md`) researches tournaments, writes a batch to `data/research/`
   (format: `data/research/SCHEMA.md`), merges it with `scripts/import-research.ts` into
   `data/tournaments/<id>.json`, and opens a PR.
2. A human reviews and merges. **`data/tournaments/*.json` in git is the editorial source of truth.**
3. On push to main, `.github/workflows/sync.yml` runs `npm run data:sync`: upserts into Supabase and
   appends field-level changes to `tournament_changes` (the knowledge base's history).
4. The site reads Supabase, or the JSON files when Supabase env vars are absent, with hourly ISR.

## Concepts
- **Tournament** = a recurring event (one cup); file `data/tournaments/<id>.json`; table `tournaments`.
- **Edition** = one year of it (`editions[]`; table `tournament_editions`). Past editions are kept forever.
- **Series** is reserved for **league series (sarjat)**, a planned later addition with its own tables.
- User data (team, follows, notes) is **local-first** in localStorage (`src/lib/store.ts`), like matchOps
  local mode; Supabase sync with login comes later.

## Code map
- `src/lib/schema.ts` zod schemas · `logic.ts` filters/registration state/dates · `snapshot.ts` change
  detection · `store.ts` local user data · `ics.ts` calendar export · `data.ts` server data loading.
- `src/app/` pages: `/` list, `/turnaus/[id]`, `/seuratut` (followed), `/joukkue` (my team).
- `src/components/` client UI (browser + filter sheet, card, star, follow bar, bottom nav).
- `scripts/` validate, import research, sync to Supabase. `supabase/migrations/` schema + RLS.

## Commands
`npm run dev` · `npm run ci` (validate data, lint, type-check, test, build) · `npm run data:validate` ·
`npx tsx scripts/import-research.ts <batch.json>` · `npm run data:sync` (needs SUPABASE_URL +
SUPABASE_SERVICE_ROLE_KEY).

## Rules
- Data accuracy is the product: never invent values; null over guesses; every edition needs sources.
  Organizer's own page beats Palloliitto's list (its dates are often one day off).
- UI text is Finnish; code, comments and docs in English.
- Mobile-first: most use is on phones (bottom nav, ≥44px tap targets, bottom sheets).
- The Supabase service-role key exists only as a GitHub Actions secret, never in the app or Vercel public env.
- Never touch matchOps' Supabase production project from this repo.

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
3. Merging to main deploys the site (Vercel), which reads the JSON files with hourly ISR.
4. Supabase is **not in use yet** (decided 2026-12-19: added only when needed, on a separate Supabase
   account). The code is ready: with `NEXT_PUBLIC_SUPABASE_*` set the site reads Supabase instead, and
   `.github/workflows/sync.yml` (manual-only until then) upserts the JSON and appends field-level
   changes to `tournament_changes`.

## Concepts
- **Tournament** = a recurring event (one cup); file `data/tournaments/<id>.json`; table `tournaments`.
- **Edition** = one year of it (`editions[]`; table `tournament_editions`). Past editions are kept forever.
- **Series** is reserved for **league series (sarjat)**, a planned later addition with its own tables.
- **No user data is saved anywhere**, not even in the browser (decided 2026-12-19: without login there
  is no phone/desktop sync, so no follows/notes/team). Filters live in the URL (`/?v=2015&s=T&m=Uusimaa`,
  keys in `logic.ts` `filtersFromParams`) so a team's view can be bookmarked or shared.

## Code map
- `src/lib/schema.ts` zod schemas · `logic.ts` filters (incl. URL params)/registration state/dates ·
  `ics.ts` calendar export · `data.ts` server data loading.
- `src/app/` pages: `/` list, `/turnaus/[id]`.
- `src/components/` client UI (browser + filter sheet, card, action bar with calendar + registration link).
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

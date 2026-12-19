# CLAUDE.md — MatchOps-Manager (tournament calendar for team managers / JoJo)

A website listing all Finnish football tournaments for joukkueenjohtajat (junior team managers):
dates, age groups, fees and registration links. Sibling project of matchOps (the coaches' app);
same stack: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 + Supabase + zod, deployed on Vercel.

## Data flow
1. A scheduled Claude run (see `RESEARCH_RUN.md`) researches tournaments, writes a batch to `data/research/`,
   merges it with `scripts/import-research.ts` into `data/tournaments/<id>.json`, and opens a PR.
2. A human reviews and merges. **`data/tournaments/*.json` in git is the editorial source of truth.**
3. On push to main, `.github/workflows/sync.yml` runs `npm run data:sync`, which upserts into Supabase
   and appends field-level changes to `tournament_changes` (the knowledge base's history).
4. The site reads Supabase (or the JSON files when Supabase env vars are absent) with hourly ISR.

## Concepts
- **Tournament** = a recurring event (e.g. one cup), file `data/tournaments/<id>.json`, table `tournaments`.
- **Edition** = one year of it (`editions[]`, table `tournament_editions`). Past editions are kept forever.
- "Series" is reserved for **league series (sarjat)**, a planned later addition with its own tables.

## Commands
`npm run dev` · `npm run ci` (validate data, lint, type-check, test, build) · `npm run data:validate` ·
`npx tsx scripts/import-research.ts <batch.json>` · `npm run data:sync` (needs service-role env).

## Rules
- Data accuracy is the product: never invent values; null over guesses; every edition needs sources.
- UI text is Finnish.
- The Supabase service-role key exists only as a GitHub Actions secret, never in the app or Vercel public env.

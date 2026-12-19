# MatchOps-Manager — handoff, status 2026-12-19

Started in a Claude Code cloud session (no access to the owner's GitHub/Vercel/Supabase MCPs there).
Continue locally with those tools.

## Done
- Next.js 16 / React 19 / Tailwind 4 / Supabase / zod app, same stack as matchOps. `npm run ci` passes.
- Finnish, mobile-first UI: tournament list with filters + "Oma joukkue" default filter, tournament pages,
  follow (★) with Kiinnostaa/Ilmoittauduttu status and notes, "Seuratut" view (deadlines, changes since
  last seen, waiting for info), .ics export, share link. User data is local (localStorage) for now.
- Knowledge base: `data/tournaments/<id>.json` (tournament → yearly editions → sources), ~120+ tournaments.
  Research round 1 was search-snippet based; round 2 (verification against organisers' pages + Palloliitto
  register `data/research/tulospalvelu-2026-12-19.txt`) ran in the cloud session.
- Supabase migration `supabase/migrations/20261219000000_tournaments.sql` (tables + RLS + change log).
- Sync script `npm run data:sync` and GitHub workflows (`ci.yml`, `sync.yml`).

## Next (in order)
1. Supabase: decide new project vs. existing org project (free tier allows 2 active projects; matchOps uses
   prod + staging). Apply the migration. Never touch matchOps production.
2. GitHub secrets for sync: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. Run the sync workflow once.
3. Vercel project from this repo; env `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   (without them the site reads the JSON files directly, which also works).
4. Weekly research run: a Claude Code scheduled task (cloud environment "jojo-turnaukset", which has open
   web access) with the prompt in `RESEARCH_RUN.md`; it opens a PR per run for review.
5. Data quality: some text fields are in English from round 1; prefer Finnish as on the source pages.

## Open decisions / ideas
- Tulospalvelu (Palloliitto register) data comes from Torneopal's undocumented API; owner chose to read the
  public page for now. Ask Palloliitto/Torneopal for official access (also a partnership opening).
- Later: league series (sarjat) as their own tables; login + Supabase sync of follows; email alerts;
  sponsors/featured listings (keep listings neutral, label paid placement); a JoJo app (budget, RSVPs,
  carpools, payments) sharing teams with matchOps.

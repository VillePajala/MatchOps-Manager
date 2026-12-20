# MatchOps-Manager — handoff

Written 2026-12-19 at the end of the first build session (a Claude Code **cloud** session started from
the mobile app). That session had no access to the owner's local GitHub/Vercel/Supabase MCPs or logins,
which is why deployment was left for a session on the owner's computer.

## TL;DR for the next session
The app works locally (`npm install && npm run dev`) with 197 real tournaments from JSON files.
Live at https://matchops-manager.vercel.app (Vercel, auto-deploys on push to main); weekly research
runs are scheduled and merge themselves (data only, CI green). Your job: watch failed/blocked research
PRs and `/muutokset` (Supabase deferred, see decisions),
then improve data quality. Steps below.

## What exists
- **App** (Finnish UI, mobile-first): tournament list with search, chips and a filter bottom sheet
  (birth year, boys/girls, region, month, indoor/outdoor, registration open); filters live in the URL
  so a team's view can be bookmarked; tournament pages with .ics export and a sticky "Ilmoittaudu" bar.
  Saves nothing except the home town in the browser (see decisions).
- **Data**: `data/tournaments/*.json`, one file per tournament, editions per year, sources per edition.
  `npm run data:validate` checks everything.
- **Supabase migration** `supabase/migrations/20261219000000_tournaments.sql`: tables `tournaments`,
  `tournament_editions`, `tournament_sources`, `tournament_changes` (append-only history), public-read RLS.
- **Scripts**: `scripts/import-research.ts` (merge research batches; null never erases; "__null__"
  clears a wrong value), `scripts/sync-to-supabase.ts`, `scripts/validate-data.ts`.
- **CI**: `.github/workflows/ci.yml` (validate, lint, type-check, test, build), `sync.yml` (sync on
  push to main when `data/tournaments/**` changes).

## How the data was gathered
1. Round 1: 4 regional research agents + 1 source-mapping agent. The network was blocked, so values
   came from **search snippets only** (marked by low/medium confidence). Spot check: Helsinki Cup matched
   its live site exactly.
2. Round 2: verification agents opened the organisers' own pages, filled registration links, fees and
   structured age groups, and added missing tournaments from Palloliitto's register snapshot
   `data/research/tulospalvelu-2026-12-19.txt` (134 entries, Dec 2026 → Oct 2027).
   Batches are in `data/research/batch-*.json` and `batch-v2-*.json`.
3. Findings (details in `data/research/SOURCES.md`):
   - Clubs need a Palloliitto tournament permit (applied in Taso); approved tournaments appear in
     **Tulospalvelu** (tulospalvelu.palloliitto.fi/tournaments) → near-complete register, best for discovery.
     No registration links there; dates often one day off from organisers' pages.
   - Registration mostly on `<name>.torneopal.fi` sites, club sites (Jopox, MyClub) or the cups' own sites.
   - No existing Finnish tournament aggregator found → the gap this product fills.
   - Tulospalvelu is a JS app over Torneopal's undocumented API (spl.torneopal.net). Owner decided:
     read the **public page** (browser render) for now; ask Palloliitto/Torneopal for official data
     access (also a partnership opening). Don't call the API directly with its embedded key.

## Data status after round 2 (2026-12-19)
197 tournaments, 278 editions. Of the upcoming editions: 151 have dates, 111 a registration link,
111 a fee, 125 structured age groups; 112 are high confidence (confirmed on the organiser's own page).
Known gaps: Lapland, Kainuu, Vaasa IFK / Sporting Kristina, Pohjois-Karjala beyond Joensuu.
Couldn't verify: Pingviini Cup (Cloudflare), KäPa Kevätturnaus fees, Turun Nappulaliiga (403).
Watch: JyPK (Jyväskylä) announced on 15.12.2026 that the club is winding down; its tournaments
(Hippoturnaus, Winter Girls' Elite Cup, Huhta Cup) are uncertain.
League-style winter series from the register (talvisarjat, Winterliiga) were left out on purpose.

## Finding every tournament (2026-12-20)
Helsingin Kevätturnaus was missing: not in Palloliitto's register (which fills up as permits are granted) and
found by no search. Owner chose to build the base club by club:
- `data/research/clubs-<area>.json`: every club with boys'/girls' teams from Palloliitto's club directory
  (tulospalvelu.palloliitto.fi/clubs → spl.torneopal.net getClubs, captured with Playwright 2026-12-20) plus every
  organiser in our data: 491 clubs (Etelä 154, Länsi 189, Itä 98, Pohjoinen 50).
- Weekly club check per area, at least 40 clubs per run, oldest first (RESEARCH_RUN.md "Club check"), at 03:00
  Helsinki: Etelä Tue (trig_01HEZdt4FX1hs8Kk2gc9JMaD), Länsi Wed (trig_0171ppw5PZ8uKzrgZFWpAFYB),
  Itä Fri (trig_016jLN5VVwF4ZmkgTD3GW7J6), Pohjoinen Sat (trig_01FHhKj8EcDjrKddKPieyTkz). WebSearch + WebFetch.
  First runs (2026-12-20) stopped after 2-6 min "to save time" (6-26 clubs each); fixed by an explicit
  no-minutes-limit rule and the 40-club minimum. Clubs where a first look finds nothing get a deep check
  (sitemap, site search, news, team pages, platforms, web search; `depth: "deep"`), owner request 2026-12-20.
- Platforms: each run records in SOURCES.md which platforms can list their tournaments.
- Manual checks (owner 2026-12-20): runs set `manual_check` on a club when a page can't be read or a tournament
  hint can't be verified. `npm run data:manual` lists them all; the owner works through them now and then.
- The weekly run does a required search sweep (season names, towns, Torneopal, 5 clubs).
- Discarded (owner 2026-12-20): a "Puuttuuko turnaus?" report link for users. Every report would need manual
  handling or a database, which doesn't fit the automatic setup. Don't propose it again.
- Coverage check 2026-12-20: we had 91% of Palloliitto's register (upcoming, open tournaments) and 96% of
  fudisturnaus.com, but 73% of our tournaments are on neither list, so club checks are the main source.
- Not built yet: recording how each tournament was found, which would let us estimate how many are still missing.

## Decisions made (with the owner)
- Same stack as matchOps; product name **MatchOps-Manager**; site UI in Finnish.
- Git JSON = source of truth, reviewed via PRs; Supabase = synced copy + history.
- Knowledge base that grows over time (editions + change log); league series (sarjat) later.
- Mobile-first design (owner: "used a lot with phone").
- 2026-12-19: **no Supabase for now.** The owner's free org already has 2 active projects (matchOps
  prod + staging); a paused project doesn't free a slot. Supabase gets added when needed, on a
  separate Supabase account (Claude's MCP then gets a second, project-local `supabase-manager` server).
- 2026-12-19: **save nothing in the browser** (later the same day: except the home town, which is
  remembered per device). Without login, follows/notes/team can't sync between a
  manager's phone and desktop, so they were removed (in git history). They return with login in Phase 1.5.
- 2026-12-20: **the JoJo's own list is planned** (my team, shortlist with status, deadlines, "changed"):
  local in the browser behind a `?beta=1` toggle first, then Supabase login and sync after tester
  feedback. Plan and architecture: `docs/VISION.md` "Saved user data". Not started yet.
- 2026-12-20: **build order and way of working** (owner): foundation, then a design system, then the
  saved-list steps; code changes go through a PR with a Vercel preview link, research data keeps
  auto-merging. Details: `docs/VISION.md` "Build order", CLAUDE.md "How code changes are made".
- 2026-12-20: **step 0 (foundation) merged** (PR #29). **Design system** built (tokens, `components/ui`
  blocks, `/tyyli`, lint rule; CLAUDE.md "Design system"), merged (PR #30).
- 2026-12-20: **saved-list steps A and B built, behind `?beta=1`** (teams, saved tournaments with status
  and note, `/oma` deadline list, "Muuttunut" marks), merged (PR #31). Step C (data safety: backup file, share link, reminders) built.
  Next: step D, give testers the beta link and collect feedback before any Supabase work.
- Cloud environment **jojo-turnaukset** (owner's personal Claude Code cloud environment) has
  unrestricted network so research runs can open the 130+ club/tournament domains.

## Next steps (in order)
1. ~~**Vercel**~~ DONE 2026-12-19: project `matchops-manager` (team ville-pajalas-projects), git-connected,
   no env vars (the site reads the JSON files).
2. ~~**Scheduled research run**~~ DONE 2026-12-19: two cloud scheduled tasks in environment
   **jojo-turnaukset**, Sonnet 5.5, no connectors, 06:00 Europe/Helsinki: Mondays all year
   (trig_0134Msqds56us4NZmE4g3ZdQ) and Thursdays Jan–Apr + Aug–Oct (trig_01TFNM33xMMgFmnW8gUUdnfX).
   Prompt points to RESEARCH_RUN.md. Each run opens a PR "Turnausdata <date>"
   that auto-merges (see below). Manage at https://claude.ai/code/routines.
   Owner chose **automatic updates**: `automerge-research.yml` merges research PRs (data/ only + CI
   green), and the site shows what changed on `/muutokset` with a weekly summary on the front page.
3. **Backfill 2026-12-19**: editions got `contacts` (only as the tournament's own page publishes them;
   names OK, owner decision) and `level_text`, `games_text`, `results_text`, `terms_text`. Four one-off
   per-area runs (etela/lansi/ita/pohjoinen, `CHANGE_TAG` so their PRs don't conflict) fill them; check
   their PRs merged and read each "could not verify" list. DONE same evening: all 4 PRs (#1-#4)
   auto-merged; of 197 tournaments 123 have contacts, 123 level, 119 games, 91 results, 112 terms.
4. **Data quality**: some round-1 text fields are English (should be Finnish as on the source);
   check low-confidence records; refresh the Tulospalvelu snapshot in each run.

## Backlog / ideas
- "Ilmoita virheestä" (report an error) button per tournament; organizer claim/correct flow.
- When needed: Supabase on a separate account (create project in eu-north-1, apply the migration,
  GitHub secrets `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, re-enable the push trigger in `sync.yml`,
  Vercel env `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Login + follows/notes/team synced across devices; alerts: planned as steps A-F in `docs/VISION.md`
  "Saved user data".
- 2026-12-19 SHIPPED from the visual mock: full dates on the stub, stamps, sticky month headers,
  registration timeline, card→page morph + cascade. Owner keeps the current colours. Not built (optional):
  hole punch, stadium font, barcode/serial, paper grain. Mock canvas: claude.ai/artifact/ATURJnPuSfsPCuwofJkqr6
- Ideas agreed for next (2026-12-19): school-holiday clash flag (per region, public dates), compare
  2-3 tournaments side by side. Later: "sopiiko meille" profile chips, overnight-needed flag, cost per
  player, same-weekend alternatives, season planner, JoJo reviews (needs login).
- Price filter; level filter (harraste/kilpa) once categories are rich.
- Tournament history page (editions, how fast it filled) from `tournament_changes`.
- Featured listings + sponsor slots (clearly labelled, never affect ranking). See `docs/VISION.md`.
- Phase 2 JoJo app; sharing teams with matchOps.

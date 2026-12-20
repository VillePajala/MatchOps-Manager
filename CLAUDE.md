# CLAUDE.md — MatchOps-Manager

Tournament calendar (and later an app) for **joukkueenjohtajat (JoJo)** — Finnish junior football
team managers. Sibling of **matchOps** (the coaches' app, repo VillePajala/MatchOps-Local); same stack:
Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 + Supabase + zod, Jest, deployed on Vercel.

**Start here:** `HANDOFF.md` (current status, what to do next, decisions made) → `docs/VISION.md`
(product, phases, monetization) → `data/research/SOURCES.md` (where tournament data comes from).

## Data flow
1. A scheduled Claude run (`RESEARCH_RUN.md`) researches tournaments, writes a batch to `data/research/`
   (format: `data/research/SCHEMA.md`), merges it with `scripts/import-research.ts` into
   `data/tournaments/<id>.json`, logs every real change to `data/changes/<date>.json`
   (`src/lib/changes.ts`), and opens a PR.
2. **Data updates go live automatically** (owner decision 2026-12-19): `automerge-research.yml` merges a
   `research/*` PR when it only touches `data/` and CI passes. The change log on `/muutokset` (plus the
   front-page weekly summary) is how the owner and users see what changed.
   **`data/tournaments/*.json` in git is the editorial source of truth.**
3. Merging to main deploys the site (Vercel), which reads the JSON files with hourly ISR.
4. Supabase is **not in use yet** (decided 2026-12-19: added only when needed, on a separate Supabase
   account). The code is ready: with `NEXT_PUBLIC_SUPABASE_*` set the site reads Supabase instead, and
   `.github/workflows/sync.yml` (manual-only until then) upserts the JSON and appends field-level
   changes to `tournament_changes`.

## Concepts
- **Tournament** = a recurring event (one cup); file `data/tournaments/<id>.json`; table `tournaments`.
- **Edition** = one year of it (`editions[]`; table `tournament_editions`). Past editions are kept forever.
- **Series** is reserved for **league series (sarjat)**, a planned later addition with its own tables.
- **Saved user data:** for everyone, only the **home town in localStorage** (`turnauskalenteri:koti`).
  Filters live in the URL (`/?v=2015&s=T&m=Uusimaa`, keys in `filters.ts` `filtersFromParams`) so a team's
  view can be bookmarked or shared. **Beta** (`?beta=1` on, `?beta=0` off, remembered in
  `turnauskalenteri:beta`): the JoJo's own list (teams, saved tournaments with status and note) in
  localStorage under `turnauskalenteri:v1:*`, through the `DataStore` interface (`lib/dataStore.ts`), page
  `/oma`, with backup file and share link (`lib/backup.ts`). Nothing leaves the browser except a share
  link the JoJo sends; Supabase login comes later (`docs/VISION.md` "Saved user data").

## Code structure (layers; imports only go downward, ESLint enforces it)
```
src/app/                    routes only: load data, render one feature. No UI logic.
src/features/<name>/        one folder per feature: its components, hooks, local logic
  browse/                   list page: Browser, SearchBar, FilterSheet, homeTown (localStorage)
  tournament/               tournament page: TournamentView, DetailBlocks, ActionBar, Contacts, RegTimeline
  changes/                  ChangeLog (/muutokset), WeekSummary (front page)
  styleguide/               /tyyli: every token and building block
  mylist/                   /oma (beta): teams, saved tournaments in deadline order
src/components/tournament/  tournament UI shared by features: TournamentCard, TournamentList, RegStamp
src/components/saved/       the JoJo's list for all features: SavedProvider (store, React Query, beta), hooks
src/components/ui/          generic building blocks (design system, see below): no tournament logic
src/lib/                    pure logic, no React: schema.ts (zod) · saved.ts + dataStore.ts + backup.ts (the JoJo's list) · logic.ts (rows, registration state,
                            age chips) · filters.ts (URL filters) · dates.ts (Helsinki dates, Finnish
                            formats) · changes.ts · ics.ts · geo.ts (areas, distances) · data.ts (server
                            loading) · clientRow.ts · textFormat.ts · places.json (GeoNames, CC BY 4.0)
```
- app → features → components/tournament | components/saved → components/ui → lib (the two components
  folders don't import each other: a card gets saved-list marks as props). Features never import each other: a part
  two features need moves down to `components/` or `lib/`.
- Inside a folder import with `./`; across folders with `@/`. `../` is not allowed in `src/` (except tests).
- Keep files under ~200 lines; split by job when a file grows past that or mixes concerns.
- `scripts/` validate, import research, register diff, manual-check list, e2e runner. `supabase/migrations/`
  schema + RLS. `e2e/` Playwright tests with frozen fixture data (`e2e/fixtures/data`).

## Commands
`npm run dev` · `npm run ci` (validate data, lint, type-check, unit tests, build) · `npm run test:e2e`
(end-to-end, screenshot and accessibility tests in the Playwright Docker image; needs Docker) ·
`npm run test:e2e:update` (re-take screenshot baselines after an intended visual change) ·
`npm run data:validate` · `npm run data:manual` · `npx tsx scripts/import-research.ts <batch.json>` ·
`npm run data:sync` (needs SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY).

## How code changes are made (owner decision 2026-12-20)
- **Code goes through a PR, never straight to main.** Branch `<area>/<short-name>`, one step per PR. Vercel
  builds a preview link for every PR; send the owner the link, and the owner says when to merge. (Research
  data PRs keep merging themselves: `automerge-research.yml`.)
- **Definition of done**, all of it before asking the owner to look:
  1. `npm run ci` and `npm run test:e2e` pass.
  2. Views use only `components/ui` building blocks and design tokens: no raw colours, sizes or one-off
     `[...]` values in feature code.
  3. New logic in `lib/` has unit tests; a new user flow has an e2e test in `e2e/`.
  4. Screenshot baselines change only when the look is meant to change; then update them, and show the owner
     the before/after images with the preview link.
  5. Docs that the change affects are updated (this file, `docs/VISION.md`, `HANDOFF.md`). No new doc files
     when an existing one fits.
- Where things are written down: this file = map, rules, way of working. `docs/VISION.md` = what and why,
  roadmap, architecture. `HANDOFF.md` = current status and dated decisions.

## Design system
- **Tokens** (`src/app/globals.css` `@theme`) are the only place the look is defined: colours, type scale by
  role (`text-micro` … `text-display-lg`), caps letter spacing (`tracking-caps-*`), radii (`rounded-stamp`,
  `-control`, `-card`, `-sheet`), shadows (`shadow-ticket`), safe-area utilities (`pt-safe`, `pb-safe-3/4`).
  Token names must not repeat a colour name (`text-stub` would be read as the stub colour).
- **Building blocks** (`src/components/ui/`): Button (variants accent/dark/dark-2/secondary/outline-accent,
  sizes sm/md/lg, `href` makes it a link), Chip + ChipRow, Tag, Stamp, Ticket (TicketLink, TicketStub,
  Paper), Sheet, Field (FormField, TextInput, Select, SearchInput), Details (DetailRow, DetailGroup,
  FactTile), Text (Eyebrow, PageTitle, SectionTitle, BackLink, Callout), icons, RichText, `cx`.
  `className` on a block is for layout only (margins, `flex-1`), never colours or sizes.
- **`/tyyli`** (hidden, noindex) shows every token and block; screenshot- and axe-tested. Change the look in
  a token or block, check `/tyyli`, and the views follow.
- ESLint rule `tokens/only-tokens` fails the build on one-off values (`w-[92px]`), raw palette colours
  (`bg-white`) or Tailwind's default type/radius/tracking scales outside `components/ui`. A new need gets a
  token or a block variant, added to `/tyyli` in the same PR.

## Rules
- Data accuracy is the product: never invent values; null over guesses; every edition needs sources.
  Organizer's own page beats Palloliitto's list (its dates are often one day off).
- UI text is Finnish; code, comments and docs in English.
- Mobile-first: most use is on phones (≥44px tap targets, bottom sheets).
- Look = **"Pääsylippu"** (owner's pick of 10 directions, 2026-12-19): dark ink page, tournaments as paper
  tickets with a date stub, orange accent, DM Sans + DM Mono. Built from the design system above.
- The Supabase service-role key exists only as a GitHub Actions secret, never in the app or Vercel public env.
- Never touch matchOps' Supabase production project from this repo.

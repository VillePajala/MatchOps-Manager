# MatchOps-Manager — product vision

## Who it's for
The **joukkueenjohtaja (JoJo)** — the volunteer team manager of a Finnish junior football team
(usually a parent). matchOps serves the **coach**; MatchOps-Manager serves the JoJo. Long term they
share teams/rosters.

## The JoJo's job (what we design around)
1. **Find tournaments**: info is scattered (club sites, Torneopal pages, Jopox/MyClub, Facebook,
   word of mouth). Must fit birth year (e.g. P2015), level (harraste/kilpa), format (5v5/8v8/11v11),
   dates, budget, travel distance.
2. **Decide** with coach and parents: compare cost, check clashes with series games and holidays.
3. **Register** before the deadline (popular tournaments fill up).
4. **Logistics**: entry fee, bus or carpools, accommodation (school floors/hotels), meals, rosters.
5. **Money**: per-player cost, collecting payments, varainhankinta (fundraising).
6. **Communication**: schedules and "what to bring" to parents, results afterwards.

## Phases
- **Phase 1 (now): tournament calendar website.** All Finnish football tournaments with dates,
  age groups, fees, packages and registration links, kept current by a scheduled Claude research run.
  Features: search and filters (bookmarkable in the URL), tournament pages, .ics export. Mobile-first.
  Only the home town is remembered on the device (2026-12-19); follows/notes are not saved, because a
  JoJo uses both phone and desktop and on-device saving without sync would split their list.
- **Phase 1.5: the JoJo's own list** (planned 2026-12-20, owner): my team, shortlist with status,
  deadlines, "changed since last visit". Local in the browser first (behind a beta toggle), then
  Supabase login and sync. Roadmap and architecture: "Saved user data" below.
- **Phase 2: the JoJo app** (matchOps for team managers): tournament planner with cost-per-player
  calculator, parent RSVP and payment tracking, carpools and room allocation, per-tournament
  checklists, season budget and fundraising, shared roster with matchOps.
- **Later: league series (sarjat)** — district/harraste series alongside tournaments (own tables;
  the word "series" is reserved for this in code).

Competition: MyClub, Jopox, Nimenhuuto cover general team admin. Don't fight them on that;
win on **tournaments + season money/logistics**, and integrate rather than replace.

## The knowledge base
Data is the asset. Every tournament keeps all yearly editions, sources with check dates and a
field-level change log (`tournament_changes`). Over time this answers: when do registrations open,
how fast do tournaments fill, how prices develop, which tournaments grow or disappear, regional
gaps — useful for JoJos, organizers, sponsors and partners.

## Monetization (owner's collaborator's idea, to develop)
Niche but well-defined audience (thousands of junior teams; JoJos, coaches, parents).
In order of realism:
1. **Featured listings for organizers** (clubs earn from tournaments and want full brackets) — likely first revenue.
2. **Fitting sponsors**: bus companies, hotels in tournament towns, sports retailers, food brands,
   insurance; season/regional sponsorship ("Turnauskalenteri presented by X").
3. **Affiliate / lead generation**: bus quotes, hotel bookings per tournament weekend.
4. **Paid JoJo app** (Phase 2): team subscription or club licence.
5. **Partnership with Palloliitto / districts**: channel and data access (or a threat if ignored).
Rule: **sponsors never affect what is listed or how it ranks; paid placement is clearly labelled.**

## Risks
- Data accuracy is the whole product (sources + check dates everywhere; automatic runs publish without review,
  so spot-check samples against the organisers' pages). A user "report a missing tournament" link was
  discarded 2026-12-20: every report would need manual handling.
- Scraping terms: link out and summarise; prefer official data access; respect robots.txt.
- Seasonality: traffic peaks Jan–Apr and Aug–Oct (registration seasons).
- GDPR: trivial in Phase 1 and 1.5 A-C (data only in the browser, nothing on a server). From 1.5 D the
  server holds an email address and the user's list: needs a privacy description, deletion of an account
  with its rows, and EU hosting (eu-north-1). Phase 2 handles player/parent data like matchOps does.
- Browser storage can vanish: Safari deletes a site's storage after 7 days without use unless it is on
  the home screen (see Saved user data, step C).

## Build order (owner decision 2026-12-20)
Build the whole project with forethought so no work is wasted: foundation first, then the building
blocks, then features made from them. Each step is one PR with a Vercel preview link for the owner.
1. **Foundation (step 0, done 2026-12-20).** Layered code structure with ESLint import rules; Playwright
   end-to-end, screenshot (phone + desktop) and accessibility tests on frozen fixture data; PR + preview
   workflow and a definition of done (CLAUDE.md).
2. **Design system (done 2026-12-20).** So the look is changed in one place, not view by view: tokens in
   `globals.css`, building blocks in `src/components/ui/`, the `/tyyli` style guide, every view moved onto
   them with identical screenshots, and a lint rule that keeps raw values out of feature code. Details in
   CLAUDE.md "Design system". Open for the owner: the tokens marked "consolidate?" in `globals.css` are
   near-duplicates kept so the look didn't change (e.g. 13 and 12 px text, seven letter spacings, 36 and
   40 px chips under the 44 px tap rule); merging them is a small visible change, best done in one go.
3. **Saved user data steps A-F** (below), built from the design-system blocks.

## Saved user data: roadmap and architecture (planned 2026-12-20)
What a JoJo does with tournaments: find (the site does this today), shortlist and check with the coach
and parents, register and pay before the deadline, follow dates, changes and costs over the season.
Saved data serves the last three. Pattern taken from matchOps (MatchOps-Local repo,
`docs/02-technical/architecture/dual-backend-architecture.md`), scaled down: we store a few teams and
a few dozen saved tournaments, not games and events.

### Steps
- **A. Foundation, behind a beta toggle (done 2026-12-20).** Data model, `DataStore` interface, `LocalDataStore`, React Query
  hooks. `/?beta=1` turns the features on in that browser and `/?beta=0` off; ordinary visitors see
  nothing new. The home town (`turnauskalenteri:koti`) is not moved: it stays the list's own setting, and
  a new team's home town starts from it.
- **B. Local features (done 2026-12-20).** (1) My team(s): the front page opens filtered for the active team; several teams
  per JoJo. (2) Shortlist (star) with status Kiinnostaa → Ilmoitettu → Maksettu → Pelattu, and a note.
  (3) Deadline list sorted by registration deadline with a "deadline in N days" warning and the deadline
  as a calendar (.ics) event. (4) "Muuttunut" badge on saved tournaments whose date, fee or status changed
  since the last visit (from `data/changes`).
  As built: teams are chips on `/oma` and on the front page; saving, status and note are on the tournament
  page; `/oma` lists saved tournaments open-deadline-first with a red warning at 14 days or less, and
  "Lisää kaikki kalenteriin" downloads one .ics with each tournament and its deadline. A shared link with
  its own filters is never overridden by the active team.
- **C. Data safety (done 2026-12-20).** `navigator.storage.persist()`; export to a file and import; a share link that carries
  the list (backup, moving to another device, sending to the coach); add-to-home-screen hint (Safari
  7-day eviction); backup reminder.
  As built (`lib/backup.ts`, `/oma` "Tietojen turvaus"): the backup file is JSON with `app` and `version`
  (newer versions are refused); the share link is `/oma?beta=1#lista=<base64url>`, in the hash so the list
  never reaches the server; both ask before importing and merge (newest `updated_at` wins, nothing is
  deleted). The reminder shows when something saved is a week old and there was no backup or reminder in
  30 days.
- **D. Feedback gate.** Testers get the beta link. Go on to E only if they use the list and ask for
  phone-desktop sync.
- **E. Supabase login and database.** New Supabase project on a separate account (decided 2026-12-19),
  eu-north-1. Login by email link (no password). `SupabaseDataStore` behind the same interface; on login
  the app switches to it. First login uploads the local data.
- **F. Needs login.** Email reminders before registration deadlines and when a saved tournament changes
  (scheduled server job); a list shared by the coach and the JoJo of one team.
- Later, with feedback: season view with clash warnings, fee total per season, compare 2-3 tournaments.

### Architecture
- **Interface first.** UI and hooks talk only to `DataStore` (getTeams/saveTeam/deleteTeam,
  getSaved/saveSaved/deleteSaved, getSettings/saveSettings, exportAll/importAll). Implementations:
  `LocalDataStore` (step A) and `SupabaseDataStore` (step E). A factory picks one by login state, so step E
  swaps the backend without touching the UI.
- **Storage: localStorage behind an async adapter** (`getItem/setItem/removeItem` returning promises, as in
  matchOps' `StorageAdapter`). Our data is small, so IndexedDB isn't needed; the adapter lets us switch if
  it ever is.
- **One record per item, not one blob per type.** Keys: `turnauskalenteri:v1:teams`,
  `:saved`, `:settings`, each a map id → record; `turnauskalenteri:v1:version` holds the data version.
  (matchOps keeps one blob per entity type and its code notes fields being lost when blobs are rebuilt.)
- **Records** (same shape as the future tables, so step E uploads them unchanged):
  - `Team` { id (uuid), name, birth_year, gender (P/T), level, home_town, created_at, updated_at }
  - `SavedTournament` { id, tournament_id, team_id | null, status, note, created_at, updated_at }
  - `Settings` { active_team_id, last_seen_at (for "Muuttunut"), backup_reminded_at }
- **Versioning and migrations** run on load, are safe to re-run, and never delete the source
  (the matchOps rule).
- **React Query** hooks (`useTeams`, `useSaved`, `useSettings`) with the user id ("local" before login) in
  the query key; writes are mutations that invalidate their key.
- **No sync queue.** Unlike matchOps (`SyncedDataStore` + `SyncQueue`), in cloud mode each change writes
  straight to Supabase; `updated_at` decides when two devices changed the same record (newest wins).
- **Step E tables:** `teams`, `saved_tournaments`, `user_settings`, each with `user_id` = `auth.uid()` and
  RLS so a user reads and writes only their own rows; tournament tables stay public-read.
- **First-login upload** (matchOps `migrationService`): read local data without changing it, upsert, check
  counts, mark done per user, keep the local copy. Logging out returns to local mode.

### Decisions needed
- ~~Before step A ships: CLAUDE.md's saved-data rule changes~~ done 2026-12-20 (beta only).
- Before step E: Supabase comes into use (CLAUDE.md), privacy description, account deletion.

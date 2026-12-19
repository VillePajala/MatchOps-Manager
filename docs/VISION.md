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
- **Phase 1.5:** login (Supabase auth, separate Supabase account) + follow (★) with status and notes,
  my team, followed view (deadlines, changes since last seen) synced across devices; email/push alerts
  for deadlines, changes and new tournaments matching the saved team; organizer "claim/correct listing".
  A first local-only version of follows/team existed before 2026-12-19 (see git history).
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
- Data accuracy is the whole product (sources + check dates everywhere, "report error" button planned).
- Scraping terms: link out and summarise; prefer official data access; respect robots.txt.
- Seasonality: traffic peaks Jan–Apr and Aug–Oct (registration seasons).
- GDPR: trivial in Phase 1 (only a home town in the browser, nothing on a server); Phase 2 handles player/parent data like matchOps does.

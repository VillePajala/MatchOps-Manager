# Recurring research run

This is the prompt for the scheduled Claude run (weekly; twice a week Jan–Apr and Aug–Oct).
Each run starts in a fresh session on this repository.

## Task
1. Read `data/research/SCHEMA.md` (output format and rules) and `data/research/SOURCES.md` (where to look).
2. **Re-check known tournaments.** For every file in `data/tournaments/`, take the upcoming edition
   (end_date in the future, or no dates). Prioritize ones whose newest source `accessed` date is oldest,
   whose dates are still null, whose `registration_url` and `official_url` are both null (the site then
   falls back to a "Lähde" button), or whose registration deadline is within 30 days.
   When you re-check a tournament, also fill `contacts` (SCHEMA.md "Contacts") and `level_text`, `games_text`, `results_text`,
   `terms_text`, `packages_text` from its own page, and rewrite its text fields that break SCHEMA.md's "Text fields" rules
   (long blobs, English, guesses like "todennäköisesti") from the source you opened. Visit the official
   page / registration page and look for changes: dates, deadlines, status (full, cancelled), fees,
   categories, registration link. Also check whether the next year's edition has been announced for
   tournaments whose current edition has finished.
3. **Discover new tournaments.** Palloliitto's register misses many tournaments (e.g. Helsingin Kevätturnaus,
   which has its own domain and Torneopal site), so do this sweep on every run, not only the seed sources.
   Give it at least a third of the run. A run told to cover one area searches only that area's towns.
   a. **Season names**: search `<name> <year> jalkapallo` for kevätturnaus, kesäturnaus, syysturnaus,
      talviturnaus, halliturnaus, loppiaisturnaus, pääsiäisturnaus, jouluturnaus, tyttöturnaus, futsal cup,
      for this year and next. Swedish too: vårturnering, cup fotboll juniorer.
   b. **Towns**: for each of the area's 10 biggest towns, search `<town> turnaus <year> juniori` and
      `<town> cup <year> jalkapallo`.
   c. **Torneopal**: search `torneopal.fi <year> turnaus` and `"ilmoitajoukkue.php" <year>`; every new
      `<name>.torneopal.fi` subdomain is a candidate.
   d. **Clubs**: open the tournaments page of at least five clubs from `data/research/clubs-<area>.json`,
      oldest `last_checked` first, and update their entries. (The monthly club check below covers all of them.)
     A tournament hint you can't verify in any part of this run goes into its club's `manual_check` (see the club
     check, step 2); add the club to the list if it is missing.
   e. Other lists in SOURCES.md (fudisturnaus.com API, Palloliitto register).
   For each candidate, check by name, city and month that it isn't already in `data/tournaments/` before
   adding it. A new tournament needs its own page or registration page as a source. A search result
   alone is not enough. Add every new source domain to SOURCES.md (that change goes in the
   same PR, under `data/`). In the PR body, list the searches run and how many new tournaments each found.
4. Write everything found or changed into `data/research/batch-run-<YYYY-MM-DD>.json` in the SCHEMA format.
   Reuse the existing id (file name) as `series_id` for known tournaments.
5. Run `npx tsx scripts/import-research.ts data/research/batch-run-<date>.json` (a run told to cover one
   area prefixes it with `CHANGE_TAG=<area>` and names its batch and branch `…-<date>-<area>`), then `npm run data:validate`
   and `npm test`. Fix any problems in your batch file and re-import.
6. The import also appends every real change to `data/changes/<date>.json` (shown on the site's
   "Muutokset" page and the front-page weekly summary); commit it with the data.
7. Create a branch `research/<date>`, commit, push and open a pull request titled
   "Turnausdata <date>" whose body lists: new tournaments, changed fields (old → new, with source),
   tournaments that could not be verified, and anything suspicious. **Do not merge it yourself:**
   `.github/workflows/automerge-research.yml` merges it automatically when it only changes `data/`
   and CI passes, which publishes the update. Change only files under `data/`; anything else blocks
   the auto-merge and waits for the owner.

## Club check (one area per run, weekly)
A separate scheduled run per area (the prompt names the area: etela, lansi, ita or pohjoinen). Goal: every club with
junior teams in the area has its pages checked about once a month, so a tournament is found even when it is on no
list and no search finds it.

**Time:** you have no time limit measured in minutes; a run may take hours. Check **at least 40 clubs** (all of them,
if fewer are unchecked). Stopping earlier "to save time" is a failed run. Save progress as you go (update the clubs
file and the batch after every ~10 clubs) so nothing is lost if the session ends.

1. Read `data/research/SCHEMA.md`, `data/research/SOURCES.md` and `data/research/clubs-<area>.json`. The list comes from
   Palloliitto's club directory (clubs with boys' or girls' teams) plus every organiser in our data, so it is close to
   complete; add a club only when you meet one that is missing (name, town, website).
2. **Check clubs** in order: `last_checked` null first, then oldest. For each, open its website and find its tournaments:
   a "turnaukset" / "tapahtumat" / "cup" page, recent news, its Torneopal site (`<name>.torneopal.fi`, Taso
   `ilmoitajoukkue.php?turnaus=<code>`), Jopox, MyClub, fudisturnaus.com, GameResultsOnline. Record `tournaments_page`,
   `platforms` (e.g. "torneopal:unitedkevatturnaus", "jopox", "myclub"), the ids of its tournaments in our data, and
   `last_checked` = today.
   **Dig deeper when the first look finds nothing.** A front page without tournament links is not "no tournaments":
   many clubs post them only in news, on a single team's page or on a platform. Before marking such a club, do all of:
   - if a page comes back empty, 403 or as a bot challenge, open it again in a headless browser (Playwright,
     `chromium.launch()`, `waitUntil: "networkidle"`) before calling it unreadable: that renders sporttisaitti.com,
     Yhdistysavain, MyClub and Jopox sites, which a plain fetch can't read;
   - if a site doesn't answer at all, try the other address forms before giving up: with and without `www.`, and
     `http://` when HTTPS fails with a certificate error (several club sites work only one way);
   - its sitemap (`/sitemap.xml`, `/wp-sitemap.xml`, `/sitemap_index.xml`): open every URL containing turnaus, cup,
     tapahtum, kisa, liiga or a year;
   - search `site:<domain> turnaus` and `site:<domain> cup`, and open the hits from the last 18 months;
   - its news ("ajankohtaista", "uutiset") for the last 12 months, and its team pages (P2014, T2016…): teams often
     run their own tournaments;
   - the club's name on the platforms: GameResultsOnline, `<club> torneopal`, fudisturnaus.com, Jopox/MyClub
     notifications, and as organiser in the latest `data/research/tulospalvelu-*.txt`;
   - a web search `"<club name>" turnaus` (this year and next).
   Then set `depth` to "deep" and list in `note` what was searched. A club whose site won't open still gets the
   platform and web searches. Only then set `last_checked`, so the rotation moves on.
   **Depth beats breadth.** Deep-check the next 40 clubs in order (more if time allows, each one deep). Never set
   `depth` "quick" and never set `last_checked` on a club you only glanced at: leave it null for the next run.
   **Leave a manual-check note when you can't verify something.** If a page still can't be read after the headless
   retry, or you see a hint of a tournament you can't confirm (a sitemap URL, a register entry, a news item, a
   Facebook-only club, a PDF you can't open), set the club's `manual_check` to one short line: what is unverified and
   its URL, e.g. "Suviheinäturnaus 2027: sporttisaitti 403 even in headless browser, https://…". A person reads these
   with `npm run data:manual` and checks them by hand. When a later run resolves it, set `manual_check` back to null.
3. **Add what is missing.** Every tournament a club shows for this or the next year that is not in `data/tournaments/`
   (check name, city and month) goes into the batch in SCHEMA format, from the club's or tournament's own page. Also
   update known tournaments whose details on the page differ from our data.
4. **Platforms.** When a platform turns out to list many tournaments (an index page, an API, a search), use it for this
   area and write what works, and what doesn't, into SOURCES.md.
5. Import with `CHANGE_TAG=clubs-<area>`, validate and test as in the task above, then open a PR from branch
   `research/<date>-clubs-<area>` titled "Seurakierros <area> <date>". Its body lists: clubs checked this run, clubs
   never checked (counts), new tournaments with the club where each was found, platform findings, and under the
   heading "Tarkistettava käsin" every `manual_check` you set or cleared.
   Change only files under `data/` (auto-merge rule).

## Before opening a PR (all runs)
Other runs may have merged while you worked. Right before pushing: `git fetch origin main`, start your branch again
from `origin/main`, re-run the import of your batch (it skips what is already there), then validate and test. Never
push a branch that conflicts with main: a conflicting PR cannot merge itself and the update never goes live.

## Useful source tips (learned in the first research session)
- fudisturnaus.com has a public tournament list: `/api/v1/public/tournaments` and
  `/api/v1/public/tournaments/<slug>` — finds Turku/Pori/Eura events missing elsewhere.
- Torneopal tournament sites (`<name>.torneopal.fi`): the first request returns a cookie/redirect stub;
  `/taso/ilmoitajoukkue.php?turnaus=<code>` lists fees per series and which series are full.
- Palloliitto register, every run: open https://tulospalvelu.palloliitto.fi/tournaments in a headless browser
  (Playwright), save the JSON the page itself loads from `torneopal.net/taso/rest/getCompetitions` (wait for the
  response; don't call that URL yourself) as `data/research/register-<date>.json`, then run
  `npx tsx scripts/register-diff.ts data/research/register-<date>.json`. Every line it prints is an upcoming register
  tournament missing from our data: find its own page and add it, or say in the PR body why not.

## Rules
- `city` must be a municipality name found in `src/lib/places.json` and `region` a maakunta listed in
  `src/lib/geo.ts` AREAS; `npm run data:validate` enforces both (distance and area filters depend on them).
- Never guess. Unknown is null. Every changed value needs a source URL accessed today.
- Don't delete tournaments. If one seems discontinued, say so in the PR body.
- Respect robots.txt and terms of use; at most a few requests per site per run; no logins.
- If a site refuses (403, Cloudflare challenge, captcha), do NOT work around it (no fake browser user agents,
  no proxies). Record it as "could not verify" in the PR body.
- Only Finnish football tournaments (futsal noted as such). League series (sarjat) are out of scope for now.

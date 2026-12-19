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
   d. **Clubs**: open the "turnaukset" / "tapahtumat" page of the area's biggest junior clubs, at least
      five per run, oldest-checked first. Keep the list in SOURCES.md under "Clubs checked"
      (club · town · tournaments page · last checked date) and add every club you find.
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

## Useful source tips (learned in the first research session)
- fudisturnaus.com has a public tournament list: `/api/v1/public/tournaments` and
  `/api/v1/public/tournaments/<slug>` — finds Turku/Pori/Eura events missing elsewhere.
- Torneopal tournament sites (`<name>.torneopal.fi`): the first request returns a cookie/redirect stub;
  `/taso/ilmoitajoukkue.php?turnaus=<code>` lists fees per series and which series are full.
- Palloliitto register: render https://tulospalvelu.palloliitto.fi/tournaments in a headless browser
  (Playwright) and save the text as `data/research/tulospalvelu-<date>.txt`; compare with the database.

## Rules
- `city` must be a municipality name found in `src/lib/places.json` and `region` a maakunta listed in
  `src/lib/geo.ts` AREAS; `npm run data:validate` enforces both (distance and area filters depend on them).
- Never guess. Unknown is null. Every changed value needs a source URL accessed today.
- Don't delete tournaments. If one seems discontinued, say so in the PR body.
- Respect robots.txt and terms of use; at most a few requests per site per run; no logins.
- If a site refuses (403, Cloudflare challenge, captcha), do NOT work around it (no fake browser user agents,
  no proxies). Record it as "could not verify" in the PR body.
- Only Finnish football tournaments (futsal noted as such). League series (sarjat) are out of scope for now.

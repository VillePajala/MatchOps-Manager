# Research output format (one JSON file per batch)

File: a JSON array of tournament records. Write valid JSON (UTF-8). One record per tournament edition.

```json
{
  "series_id": "kebab-case-stable-id, e.g. helsinki-cup (same id every year)",
  "name": "Official tournament name",
  "organizer": { "name": "Club or company", "website": "https://..." },
  "city": "Main city",
  "region": "Maakunta, e.g. Uusimaa",
  "venues": ["Venue names if known"],
  "surface": "outdoor | indoor | mixed | unknown",
  "recurring": true,
  "first_held_year": null,
  "edition": {
    "year": 2027,
    "start_date": "YYYY-MM-DD or null",
    "end_date": "YYYY-MM-DD or null",
    "registration_opens": "YYYY-MM-DD or null",
    "registration_deadline": "YYYY-MM-DD or null",
    "categories": [
      { "gender": "P | T | S (sekajoukkue) | M (miehet) | N (naiset)", "birth_year": 2015, "level": "e.g. harraste / kilpa / haaste / null", "format": "e.g. 5v5 / 8v8 / 11v11 / null" }
    ],
    "categories_text": "Categories exactly as the source lists them",
    "fee_text": "Fee as the source states it, e.g. '350 € / joukkue'",
    "fee_min_eur": null,
    "fee_max_eur": null,
    "packages_text": "Accommodation/meal packages with prices, e.g. 'Koulumajoitus 25 €/hlö/yö; Ateriapaketti 40 €/hlö'",
    "level_text": "Levels offered, e.g. 'Kilpa (tasot 1–2); Haaste (3–4); Harraste (5)'",
    "games_text": "Games per team and match length, e.g. 'Vähintään 4 ottelua; 2 × 12 min'",
    "results_text": "Whether scores/standings are kept, e.g. 'P2016 ja nuoremmat tulokseton; P2015 ja vanhemmat sarjataulukot ja finaalit'",
    "terms_text": "Cancellation and payment terms, e.g. 'Maksuton peruutus 30 pv ennen; Lasku ilmoittautumisen jälkeen, eräpäivä 14 pv'",
    "team_count_text": "Approx. number of teams if stated",
    "registration_url": "Direct link to ilmoittautuminen, or null",
    "official_url": "Tournament home page",
    "contacts": [ { "name": "Name as published, or null", "role": "e.g. Turnausjohtaja / Turnauksen sähköposti", "email": "x@y.fi or null", "phone": "+358 40 123 4567 or null" } ],
    "status": "announced | registration_open | registration_closed | full | cancelled | finished | unknown"
  },
  "past_editions_seen": [ { "year": 2026, "start_date": "...", "end_date": "...", "team_count_text": "..." } ],
  "sources": [ { "url": "https://...", "accessed": "2026-12-19", "supports": ["dates", "fee", "categories"] } ],
  "confidence": "high | medium | low",
  "notes": "Anything useful for a joukkueenjohtaja, plus caveats"
}
```

Rules
- NEVER guess. A field you cannot find in a source is null. Do not extrapolate dates from past years into `edition`; put last year's data in `past_editions_seen` instead and set status "unknown" or "announced" only if a source says so.
- If only the previous year's edition (2026) is documented, still record the tournament: put 2026 data in `past_editions_seen`, set edition.year to the next expected year with null dates, confidence "low". This tells us the series exists.
- Every record needs at least one source URL.
- Finnish football (jalkapallo) and futsal only if clearly marked; set notes "futsal" for futsal. Focus on junior (juniori) tournaments; include adult/veteran ones too if you find them, but don't hunt for them.

Text fields (`categories_text`, `fee_text`, `packages_text`, `team_count_text`, `level_text`, `games_text`,
`results_text`, `terms_text`, `notes`)
These rules apply to every source, whatever its format (web page, PDF, Torneopal/MyClub/Jopox page,
Palloliitto register, an API, a social media post). Extract the facts and rewrite them in this shape; never
paste a page's layout, bullets or marketing copy. The site turns this shape into a readable list.
- Finnish, as the organiser writes it; translate English or Swedish wording, keep proper names.
- One fact per item, items separated by "; " (semicolon + space). No line breaks, bullets (•, -, *), emoji
  or HTML.
- An item about one day starts with the date as `D.M.` (or a range `D.–D.M.`): `13.2. P2014 8v8`.
- A heading that covers the whole list goes first, ending in ": ": `Yksipäiväiset turnaukset: 21.11. P2017 5v5; …`.
- Labelled items as `Label: value`: `Pojat: P2016–P2011; Tytöt: T2017–T2010`.
- A general remark goes last as its own sentence after the final item: `…; 20.3. P2013 11v11. Useimmat sarjat täynnä.`
- Series names as Palloliitto writes them (P2016, T2014–2015, 5v5/8v8/11v11), fees as `140 €/joukkue`.
- Facts only, as stated by the source. No guesses or hedges ("todennäköisesti", "luultavasti", "probably"):
  if the source doesn't say it, leave it out.
- Per series where they differ, as labelled or dated items: `P2016: tulokseton; P2014: sarjataulukot`.
- Prices with unit: `25 €/hlö/yö`, `140 €/joukkue`. Results: say "tulokseton" only if the source says so.
- Write for the team manager, never about the research: no "sivulla ei mainittu", "ei löytynyt",
  "403", "korjattu", "päätelty" or what a page lacked. A missing fact is simply left out (null).
  Problems go in the PR body ("could not verify"), not in the data.
- Keep each field short: at most about 15 items or 600 characters; details beyond that belong on the
  organiser's page, which the site links to.

Contacts (`contacts`)
- Only contacts the tournament's own page, invitation (kutsu) or registration page states for this
  tournament: the tournament email, phone, and named people (e.g. turnausjohtaja) as published there.
  They are public and meant for teams to use.
- Never take contacts from anywhere else (club board lists, staff pages, social media, other events), and
  never combine a name from one place with a number from another.
- Copy exactly; role in Finnish as the page says it; phone as written (keep the +358 or 0 prefix).
- Each contact needs an email or a phone. Put the page in `sources` with `supports: ["contacts"]`.
- When re-checking, write the full current list; a contact the page no longer shows is dropped.

Verification runs
- To update a tournament already in `data/tournaments/<id>.json`, use that file name (without .json) as `series_id`.
- Include the full current edition object with every field you verified. A field you could not check may stay null (null never erases existing data).
- If an existing value is WRONG and the right value is unknown, write the string "__null__" to clear it.
- Put the page you actually read in `sources` with today's `accessed` date and list in `supports` which fields it confirms.

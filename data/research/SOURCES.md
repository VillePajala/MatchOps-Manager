# Sources for Finnish football tournaments

Research date: 2026-12-19. Scope: where Finnish football and futsal tournaments are announced, and where teams register for them, judged as inputs for a weekly automated crawl.

## How this was researched (read first)

- **No pages were fetched directly.** This session's network blocked every direct request: `curl` was refused by the proxy for www.palloliitto.fi, tulospalvelu.palloliitto.fi, taso.palloliitto.fi, www.torneopal.fi and helsinkicup.fi, and WebFetch could not resolve www.palloliitto.fi or www.torneopal.fi. I stopped trying more hosts after that.
- Everything below comes from **web-search result titles, URLs and snippets** (searches run 2026-12-19). Where a claim rests on a snippet, it is labelled as such. Anything I concluded myself is marked **(inferred)**.
- **robots.txt and terms of use were not checked for any source**, because none could be fetched. A search for Torneopal's terms of use returned nothing relevant. Checking them is the first job once the crawler has network access (see "Open items").
- Hosts the crawl environment needs: `tulospalvelu.palloliitto.fi`, `www.palloliitto.fi`, `www.datocms-assets.com`, `*.torneopal.fi` (each tournament has its own subdomain, so the hosts must be listed one by one or matched by pattern), `spl.torneopal.net`, `helsinkicup.fi`, `vjs.fi`, `fc.tps.fi`, `www.fcfj.fi`, `gameresultsonline.com`, plus the club domains listed below.

## Key finding: the Palloliitto permit pipeline

Seen in two search summaries: Palloliitto's 2026 season guide for clubs (`https://www.datocms-assets.com/62562/1760958033-tulevakausi2026_seurat.pdf`) and the Itäinen alue guide (`https://www.datocms-assets.com/62562/1792491982-ita-ilmoittautumisohjeet-2027.pdf`). Both say a club must **apply for a Palloliitto tournament permit (turnauslupa) in Taso**, and that approved tournaments **appear in the tournament list of the Tulospalvelu (results service)**. The palloliitto.fi tournaments page also says clubs apply for the permit in Taso.

**(inferred)** So `tulospalvelu.palloliitto.fi/tournaments` is close to a canonical register of every sanctioned tournament in Finland, junior and adult, football and futsal. Tournaments held without a permit (very informal events, some futsal and hobby events, foreign cups) will be missing from it.

## Source evaluations

The rating is usefulness for a weekly automated crawl, from 1 (low) to 5 (high).

### 1. Palloliitto Tulospalvelu – tournament list ★ 5/5
- **URL:** https://tulospalvelu.palloliitto.fi/tournaments (page title "Turnaukset")
- **Coverage:** Nationwide and multi-region. Snippets show region labels on entries (Itäinen alue, Eteläinen alue), and 2027 events from January to October. Junior events dominate, but the list also includes winter series (e.g. "Intersport Talvisarja 2026-2027") and futsal series.
- **Example 2027 entries seen in snippets:** Talvi Aura Cup 8.–16.1.2027 Turku (TPS Juniorijalkapallo); 12.–13.2.2027 Klaukkala, Nurmijärvi; U11 KYKY-turnaus Kauhajoki 19.3. and Mikkeli 21.–22.3.; HJK 7v7 kevätturnaus 2.–3.4.; Porvoo Cup 11.–12.6. (boys) and 21.–22.5. (girls); Stadi Cup 8.–12.6.; Jussin Cup Valkeakoski 11.–12.6.; Nopsa Cup Nastola/Lahti 18.–19.6.; TPK Soccer Cup Turku 18.–19.6.; Huima AS-Timantti Äänekoski 18.–19.6.; Vantaa Cup 18.6.–3.7.; Aura Cup Turku 1.–3.7.; Tikkurila Cup 29.–31.7.; Itämeri Cup Hanko 30.–31.7.; Saimaa Turnaus Lappeenranta 8.–9.10.; Tyttöjen Kesäturnaus Valkeakoski.
- **Structure:** One list page with name, date, place and organiser; per-entry region labels. One search summary described it as a "plain list of names and dates" **without per-tournament registration links**. Not verified directly.
- **Currency:** High. It already shows events through autumn 2027 in December 2026.
- **Registration:** Not here. It points to the organiser.
- **Machine access:** The Tulospalvelu front end is backed by the Torneopal "Taso REST" API (see #2). **(inferred)** The tournament list is probably served from the same API.
- **Caveat:** Dates sometimes differ from organisers' own pages by a day (Porvoo girls 21.–22.5. here vs 22.–23.5. on fcfj.fi; Stadi Cup 8.–12.6. vs 9.–13.6.; Aura Cup 1.–3.7. vs 2.–4.7.). Treat the organiser's page as the authority for dates.
- **Crawl use:** The primary discovery source. Diff it weekly against the database.

### 2. Taso REST API (Torneopal backend for Palloliitto) ★ 4/5 (pending terms check)
- **Base URL (from community code):** `https://spl.torneopal.net/taso/rest` (older references: `spl.torneopal.fi/taso/rest/help`). Endpoints seen: `getCompetitions` (`?current=1`), `getMatches`, `getTeam`, `getCategories`, `getSeasons`, among others.
- **Sources:** github.com/mplattu/torneopal-info; the community "tulospalvelu-mcp" server (jsvirtane), listed on glama.ai and lobehub.com; issues and PRs in other community repos.
- **Auth:** It needs an `Accept: json/<key>` header. The MCP README says to copy it from the Tulospalvelu site's own requests. One project reports 403s for uncached calls and 403 responses cached at the edge for 60 s.
- **Coverage:** Competitions, matches, teams, standings for football and futsal. A tournament-list endpoint was **not** seen in the snippets.
- **Concern:** There is **no official public API documentation or terms**, and the key comes from Palloliitto's own front end. **(inferred)** Using it without permission is a grey area. Before relying on it, ask Palloliitto or Torneopal for an API key. Until then, prefer the public HTML list (#1).

### 3. Palloliitto.fi – tournaments and events pages ★ 4/5
- **URLs:**
  - https://www.palloliitto.fi/turnaukset-ja-lopputurnaukset (index of Palloliitto's own events: Kaleva Cup, Lasten Karuselliturnaukset, KKI-lopputurnaukset, Saimaa Turnaus, Unelma Cuppi, 5v5 Cup, Simo Syrjävaara Cup)
  - `https://www.palloliitto.fi/kilpailut/turnaukset-ja-lopputurnaukset/<slug>` (e.g. `lasten-karuselliturnaukset`, `kki-lopputurnaukset`, `futsal-kki-lopputurnaukset`, `unelma-cuppi`, `simo-syrjavaara-futsal-cup`)
  - `https://www.palloliitto.fi/tapahtumat/<slug>-<year>` (per-event pages, e.g. `futsalin-m40-sm-lopputurnaus-2027`, `unelma-cuppi-2027`, `harrastejoukkueiden-sm-turnaus-simo-syrjavaara-futsal-cup-2027`, `saimaa-turnaus-2026-ilmoittautuminen`)
  - `https://www.palloliitto.fi/ajankohtaista/...` (news, often "ilmoittautuminen ... käynnissä")
- **Coverage:** Federation-run events only: children's karuselli events, KKI (veterans/hobby) finals, futsal SM finals, hobby cups, regional events. Junior and adult.
- **Structure:** Per-event pages with stable, predictable slugs. Some pages are stale; one summary called the Simo Syrjävaara Cup page about 1,600 days old.
- **Registration:** Usually **through Taso** (club login). Examples: Futsal KKI finals, deadline 10.1.2027; Simo Syrjävaara Futsal Cup 10.–11.4.2027 Espoo, deadline 15.3.2027; Unelma Cuppi 11.9.2027 Vantaa, deadline 28.8.2027.
- **Hosting:** Assets on `www.datocms-assets.com/62562/...` (a DatoCMS headless CMS). **(inferred)** It may expose a sitemap.
- **Crawl use:** Check the turnaukset index and the /tapahtumat/ listing weekly. Search the news for "ilmoittautuminen".

### 4. Palloliitto regional (alue) material ★ 2/5
- There are no separate regional tournament calendars in the search results. Regional content consists of PDFs on datocms-assets (season and registration guides, e.g. the Itäinen alue 2027 guide), the Eteläinen alue karuselli events, and the Pohjoinen alue Kaleva Cup (P/T12).
- **Crawl use:** Low. The regions feed into the Tulospalvelu list. Check the PDFs once a season for rules and deadlines.

### 5. Torneopal tournament sites (`<name>.torneopal.fi`) ★ 5/5 for detail, 2/5 for discovery
- **Pattern:** Each tournament gets a subdomain. Seen in results: `porvoocup.torneopal.fi` (Porvoo Cup 2027), `talentcup.torneopal.fi` (Talent Cup 2027), `jymycup.torneopal.fi` (Jymy Cup 2027, Aura: 5v5 24.–25.7. and 8v8 30.7.–1.8.2027), `stadicup.torneopal.fi` (Stadi Cup 2027), `helsinkicup.torneopal.fi` (player lists and schedule), `lopsfutsalcup2027.torneopal.fi` (LoPS futsal, January 2027, 2014-born, 8/8 full), `cometscup2022.torneopal.fi` (an old one). Vantaa Cup and Winterliiga (HJK/KäPa) also register through Torneopal, and the Eerikkilä Challenger Cup reportedly does too (deadline 28.2.2027, per a search summary).
- **Coverage:** Most mid-size and large junior cups (inferred from how often it appeared). Some subdomains are year-specific, others are reused each year.
- **Structure:** Per-tournament site with categories, fees, registration form, team lists, schedule and results. Team lists and capacity ("8/8") are valuable signals for "full or open".
- **Registration:** **Yes**, often directly here.
- **Discovery:** The `www.torneopal.fi` front page was not reachable, and no public index of all tournaments was found. Subdomains must be discovered from other sources (Tulospalvelu, club sites, search).
- **Concern:** Terms and robots were not checked.

### 6. Big cups' own sites ★ 4/5 each (few pages, high value)
- **Helsinki Cup:** https://helsinkicup.fi (fi/en). 2027: 12–17 July, 52nd edition, about 1,700 teams. Boys B7–B16 (born 2020–2011), girls G7–G18 (2020–2009). New formats and a B9 Trophy (5v5). Registration opened 15.9.2026 (news dated 10.9.2026). Brochure PDF: `helsinkicup.fi/wp-content/uploads/2026/09/HESACUP-2027-Turnausesite-EN-2_small.pdf`. Built on WordPress (inferred from `wp-content` paths), so it **probably has a sitemap and an RSS feed (inferred)**. Rosters are kept in Torneopal.
- **Vantaa Cup / Talvi Vantaa Cup (VJS):** https://vjs.fi/vantaacup/ and https://vjs.fi/talvivantaacup/. A 2027 snippet showed 19–20 June (4v4/5v5; 99 €, 119 €, 169 €) and 2–4 July (7v7/8v8; 325 € and 285 €). Talvi Vantaa Cup: 6–7 Feb (U7–U10) and 5–7 March 2027 (7v7, 8v8, 11v11 incl. PU14/PU15). Registration through Torneopal.
- **Aura Cup (FC TPS):** https://fc.tps.fi/turnaus-ja-tapahtuma/aura-cup-2027/ and a news post saying registration is open for three tournaments.
- **Helsingin Kevätturnaus (Käpylä United + Helsingin Talviliiga):** https://kevatturnaus.fi/ (series and prices on ?page_id=92), registration at unitedkevatturnaus.torneopal.fi. Big May tournament that is NOT in Palloliitto's register: missed until the owner pointed it out (2026-12-20). Tournaments with their own domain or a Torneopal subdomain can be missing from the register, so search for them too (e.g. "kevätturnaus 2027", "cup 2027 jalkapallo juniorit", "turnaus torneopal 2027").
- **Porvoo Cup (FC Futura Juniorit):** https://www.fcfj.fi/ (news post "Porvoo Cup 2027 – ilmoittautuminen on nyt avoinna") and porvoocup.torneopal.fi.
- **HeinäCup (Jyväskylä):** https://www.heinacup.fi/ (2.–4.7.2027 per snippet, with an "Ilmoittaudu tästä" link).
- **KTP Cup (Kotka):** https://fcktpjuniorit.fi/turnaukset/ktp-cup/ (autumn; registration opens later).
- **Kaleva Cup (Oulu, P/T12, Pohjoinen alue):** https://www.palloliitto.fi/kaleva-cup plus Kaleva newspaper articles.
- **Eerikkilä:** https://eerikkila.fi/en/sport/football/football-tournaments/ (a listing of Eerikkilä's own tournaments) and the Challenger Cup product page.
- **Crawl use:** Weekly or biweekly checks on a curated list of about 20–40 major cups.

### 7. Club websites (Jopox, MyClub and WordPress) ★ 3/5
- **Jopox-hosted club sites** follow the URL pattern `/seura/<id>/<slug>`. Seen: `tp47.com/seura/5076/outokumpu-tornio-cup-2026` (Tornio Cup 23.–26.7.2026, ages 6–15); `huimajuniorijalkapallo.fi/seura/1347/timantti-turnaukset-2026-2027-halli` (Huima's indoor tournament series, with team lists and some classes full); `juniorit.jjk.fi/seura/1320/...`; `palloiirot.fi/seura/1930/...`. Documents are served from `<club>.jopox.fi/api/documents/download/<id>`. Jopox has no public cross-club tournament index (inferred: none was found).
- **MyClub:** Clubs publish public notifications at `<club>.myclub.fi/flow/notifications/<id>`, e.g. `fcfj.myclub.fi/flow/notifications/260269` ("Porvoo Cup 2027 – ilmoittautuminen on nyt avoinna!"). MyClub is otherwise used for club fees and events. No public tournament index was found.
- **Other club pages with tournament lists:** `ppj.fi/toiminta/ppjturnaukset/` (PPJ Helsinki, its tournaments per year and age, including 2027, e.g. Helsinki Kick Off Cup), `hjk-j.fi/palvelut/turnaukset-ja-sarjat/talviturnaus/` (HJK Talviturnaus 2027, 4v4/5v5 for 2017–2020, early bird until 15.11.2026), `hjk-j.fi/.../helsingin-liiga/`, `lops.fi/junioriturnaukset-2026-2027`, `kapylanpallo.fi` (Winterliiga PDF).
- **Registration:** Often on the club's own form (Google Forms, e.g. Käpylä United's autumn tournament) or by linking out to Torneopal.
- **Crawl use:** Keep a curated list of each club's "turnaukset" page, and add clubs as they are discovered through Tulospalvelu organiser names.

### 8. GameResultsOnline ★ 2/5
- **URL:** https://www.gameresultsonline.com/football; per tournament `gameresultsonline.com/<org>/<tournament>`.
- **Seen:** Inter Cup 3.–4.10.2026 Turku (FC Inter; 260 € early bird, 290 € after), Rauman Futisfestivaalit 6.–7.9.2025 (Pallo-Iirot, born 2014–2018). Most other football content looked old (2015–2018). It is also used for ice hockey.
- **Crawl use:** A minor secondary platform. Check the football index monthly.

### 9. Tournify ★ 1/5
- https://tournifyapp.com. It offers online registration with payment, but **no Finnish football tournament using Tournify was found**.

### 10. Suomisport ★ 1/5
- It is the Olympic Committee's event and registration service, used by other sports. **No football tournament registering through Suomisport was found.** Football uses Taso instead.

### 11. Futsal ★ (covered by #1, #3, #5)
- Federation futsal events appear on palloliitto.fi /tapahtumat/ (2027 futsal SM finals for N30 and M35–M65 age classes; hosts include FC Falcons Pori, Hot Lips Turku, HFN Nokia, FCD Kerava, Ilves, Ponnistus) and register through Taso. The summary table and event pages disagree on some dates (M40 10–11 vs 11–12 April; M45 20–21 vs 21–22 March).
- Club futsal cups use Torneopal (e.g. LoPS futsal cup) or club pages.
- No separate futsal aggregator was found.

### 12. Aggregators and third-party lists ★ 1–2/5
- **No Finnish-language aggregator** covering all football tournaments ("turnauskalenteri", "jalkapalloturnaukset 2027", "futisturnaukset") was found. This is the gap the project fills.
- **youngtalentsgroup.com** ("Tulevat Jalkapalloturnaukset 2027", paginated): an international tour operator listing, with Finnish entries mostly stale (Helsinki Cup 2023, Finest Pihlis Elite Cup 2023). Rating 1/5.
- **euro-sporting.com, premierinternationaltours.com:** International travel-cup listings. Rating 1/5, but useful later for Finnish teams travelling abroad.
- **myhelsinki.fi/events/helsinki-cup:** A city event listing. Rating 1/5.

### 13. Facebook pages and groups ★ 1/5 (noted only)
- Clubs use Facebook, Instagram and WhatsApp to announce tournaments (seen in club guides). Searches found **no** national or regional Facebook group dedicated to football tournaments. Facebook content is login-gated and its terms forbid scraping, so it should not be crawled. It is useful only for manual tips.

### 14. News and press ★ 2/5
- **sttinfo.fi** (Helsinki Cup and Palloliitto press releases, e.g. the U17 women's EURO 2027 in Vaasa, Pietarsaari and Seinäjoki, 9–22 May), **kaleva.fi** (Kaleva Cup), and local papers. Useful for big events and for confirming changes. STT Info has per-publisher newsrooms (inferred: probably with RSS).

## Recommended seed sources (top 8)

| # | Source | Why |
|---|---|---|
| 1 | tulospalvelu.palloliitto.fi/tournaments | Near-canonical list of sanctioned tournaments (permit pipeline), nationwide, current a year ahead |
| 2 | palloliitto.fi /turnaukset-ja-lopputurnaukset and /tapahtumat/ | Federation events (karuselli, KKI, futsal SM, hobby cups), with Taso registration and deadlines |
| 3 | `*.torneopal.fi` tournament sites | Registration, fees, categories and capacity; the detail layer for most cups |
| 4 | Big-cup sites (helsinkicup.fi, vjs.fi, fc.tps.fi, fcfj.fi, heinacup.fi, eerikkila.fi, fcktpjuniorit.fi) | Large cups, with early registration openings and price changes |
| 5 | Club tournament pages (curated: ppj.fi, hjk-j.fi, huimajuniorijalkapallo.fi, lops.fi, tp47.com …) | Small and indoor (halli) tournaments, often missing from the big lists |
| 6 | Taso REST API (spl.torneopal.net) | Structured data, **only after** getting permission or a key |
| 7 | gameresultsonline.com/football | A minor platform with a few Finnish cups |
| 8 | Web search (Claude run) | Discovering new organisers and subdomains |

## Crawl strategy

1. **Weekly discovery (main loop):**
   - Fetch `tulospalvelu.palloliitto.fi/tournaments`, normalise (name, date range, place, organiser, region) and diff against the database. Flag new, changed and removed entries. Watch for this page needing JavaScript (inferred risk: Tulospalvelu is an app front end). If it does, use a headless browser or, with permission, the API.
   - Fetch the palloliitto.fi turnaukset index and the /tapahtumat/ listing. Look for new slugs and "ilmoittautuminen" news.
2. **Weekly enrichment:** For each upcoming tournament with a known organiser URL or Torneopal subdomain, re-fetch the detail page. Extract categories, ages and formats (4v4/5v5/7v7/8v8/11v11), fees, registration link, deadline and status (open, full, closed), and capacity counts.
3. **Resolving the registration link:** For each new Tulospalvelu entry, try in this order:
   1. Guess `<slugified-name>.torneopal.fi` and the `<name><year>.torneopal.fi` variant.
   2. Look on the organiser club's site for a "turnaukset" page.
   3. Run a web search for `"<name>" 2027 ilmoittautuminen`.
   
   Store the confirmed URL and the source used.
4. **Monthly sweeps:** Run web searches in Finnish and Swedish for "turnaus 2027 ilmoittautuminen", "cup 2027 jalkapallo", "halliturnaus", "futsal turnaus", and the region names. Also check GameResultsOnline football and the curated club pages. Add any new Torneopal subdomains and clubs to the seed list.
5. **Seasonality:** Increase frequency (twice a week) from August to October, when next summer's cups open registration (Helsinki Cup opened 15.9), and from November to January for indoor (halli) events and Taso deadlines.
6. **Data hygiene:** Store the source URL, the time it was fetched and a content hash for each field. Treat organiser pages as authoritative for dates, since Tulospalvelu differs by ±1 day in several cases. Keep past editions to build history (recurring cups, typical opening dates, fees over time).
7. **Politeness:** Identify the crawler with a generic user agent, keep it to 1 request every few seconds per host, cache, and only fetch changed pages (ETag/Last-Modified). Respect robots.txt once it is verified.

## Open items

- Allow the hosts listed at the top, then verify robots.txt and terms for palloliitto.fi, tulospalvelu.palloliitto.fi, torneopal.fi and helsinkicup.fi.
- Confirm whether the Tulospalvelu tournament list renders server-side or through an API call, and capture that call.
- Ask Palloliitto or Torneopal about official data access or an API key. This could also open a partnership, given the sponsor and monetisation plans.
- Confirm whether a public Torneopal index of tournaments exists (www.torneopal.fi was unreachable).

## Clubs
The organisers of each area are listed in `data/research/clubs-<area>.json` (website, tournaments page, platforms,
last checked). The monthly club check in RESEARCH_RUN.md keeps them up to date.

## Platform findings (monthly club check, lansi, 2026-12-20)
- fudisturnaus.com `/api/v1/public/tournaments` works with plain curl (905 tournaments); in December it only lists events up to May 2027, nothing new for lansi.
- Torneopal tournament sites (e.g. `valipaivaturnaus.torneopal.fi`) are readable with curl and carry dates, fees and deadlines on the front page; there is no index of all sites.
- Jopox club sites expose tournament pages as `/seura/<id>/<slug>`; the homepage menu lists them.
- Could not fetch: fcsport.fi (HTTP/2 error), fc.tps.fi turnaukset page (connection reset), fckangasala.fi and turunnappulaliiga.fi (empty 202 reply).
## Platform findings, Itä club check 2026-12-20
- gameresultsonline.com: each club has an index page `/<club>` listing all its tournaments (name, dates, team count, series, "Ilmoittaudu" link) — fetchable with plain curl and complete; best club-level source.
- tulospalvelu.palloliitto.fi/tournaments: renders in Playwright; the ITÄ filter button did not narrow the list in a headless run, so filter by place/organiser from the full text.
- komeetat.fi returns 403 to plain requests (not worked around).
## Platform notes from the pohjoinen club check (2026-12-20)
- Jopox club sites (fcraahe.fi, herculesjuniorit.fi, ajaxsarkkiranta.fi, kokkolacup.fi, tp47.com) have no tournament index; tournaments are menu pages under `/seura/<id>/...`, so check the site's menu. Plain curl works.
- KePS (Ruska Cup) registers through `tulospalvelu.sevenbeach.fi/<slug>`.
- ONS uses MyClub; its tournaments are under `/turnaukset/`. Its 5v5 Cup is an adult hobby event.
- Kempele Talviliiga is run on a Google Sites page (sites.google.com/tervaritjuniorit.fi/talviliiga/).
- Palloliitto register (tulospalvelu-2026-12-19.txt) lists only Kalajoen Talviliiga and Jussin Cup for this area; most northern cups are not on it.

## Club check findings (pohjoinen, 2026-12-20)
- Jopox club sites (`/seura/<id>/<slug>` pages, e.g. haupa.fi is Google Sites, tp47.com, tervaritjuniorit.fi, kajaaninhaka.fi) list their tournaments in the "Turnaukset/Tapahtumat" menu; homepage HTML fetch with curl works and the menu links lead to the tournament pages.
- `keminmaanpallo.fi` (listed domain) is now a spam site; kokkolanpalloseura.fi, oulunharrastefutis.fi, merilappiunited.fi returned no content; onssi.fi/seura blocks automated access (403).

## Club check findings (etela, 2026-12-20, deep pass over the 33 earlier "could not verify" clubs)
- **Plain fetches return empty pages for most club sites, but a headless browser (Playwright, `chromium.launch()`, `waitUntil: networkidle`) renders them fully.** This applies to Yhdistysavain sites (asku.fi, halkianalku.com, hps.fi, japs.fi, riihimaenpalloseura.fi, pep.fi, leppavaaranpallo.com, joutsenonkullervo.yhdistysavain.fi), `*.sporttisaitti.com` and MyClub sites. The earlier "empty content" verdicts were a fetch problem, not an absence of tournaments. Sitemaps (`/sitemap.xml`) are readable the same way.
- Yhdistysavain/MyClub sites list tournaments under "Turnaukset"/"Tapahtumat" menu pages (hps.fi/turnaukset, japs.fi/tapahtumat/turnaukset, riihimaenpalloseura.fi/turnaukset-ja-leirit) with registration on Torneopal (`jarvenpaacup.torneopal.fi`, `japstalviturnaukset.torneopal.fi`, `ripskesa.torneopal.fi`, `ripssyys.torneopal.fi`, `ripscup.torneopal.fi`), which also render in a headless browser.
- **fudisturnaus.com `/api/v1/public/tournaments` (905 entries) was the best discovery source this run:** filtering future tournaments against `data/tournaments/` found 12 missing Etelä tournaments (Kartsi Cup girls' series, I-HK Cup and Spring Rush, Valtti spring tournaments, Ekenäs Santa Fé Cup, IIF Minicup, One Day Challenge Cup, JaPS Kevätturnaus). The tournament's own page is `https://www.fudisturnaus.com/t/<slug>` and `/api/v1/public/tournaments/<slug>` returns `info`, `ageGroups` and `address`.
- **Not reachable from the research environment** (connection blocked or 502, not worked around): fcvillisiat.net, espoontikka.fi, fcespoo.fi, grifkfotboll.fi, fcpohu.fi, karkkilanjalkapalloseura.fi, visafutis.net (429), facebook.com (login wall). Their clubs were searched on the web instead and nothing was found.
- GrIFK runs "Intersport Talvisarja 2026–2027" (19.10.2026–9.4.2027) and "McDonalds Talviliiga 2026–2027" (24.10.2026–4.4.2027) at GrIFK Areena according to the Palloliitto register; not added because grifkfotboll.fi could not be opened.

## Club check findings (lansi, 2026-12-20, second pass)
- sporttisaitti.com club sites (fcfolk, fcloppi, fcnokia, apv.fi): content pages return an empty 202/403 bot challenge; only robots.txt and sitemap.xml read, so page contents could not be verified (not worked around).
- fudisturnaus.com `/api/v1/public/tournaments` (use `curl -L`) lists club-run events with organiser names (e.g. "FC RP" = FC Ruskon Pallo); `/api/v1/public/tournaments/<id>` gives age groups and info text.
- Any `<x>.torneopal.fi` answers 200 with a placeholder, so guessed subdomains prove nothing. gameresultsonline.com/<club> works only for exact slugs (fc-sport, fc-inter-turku, fcnokia, ff-jaro); a 404 proves nothing.
- Jopox club sites are client-rendered with no sitemap; use WebFetch and open the menu and news pages. Floorball and senior futsal clubs in the club list host no junior football tournaments.

## Club check findings (lansi, 2026-12-20, third pass)
- peu.fi, laitilanjyske.fi, nops.fi, oulaistenhuima.fi answer automated requests with a CloudFront 403, and sporttisaitti.com sites with an empty bot-challenge page; these clubs stay unchecked (not worked around). PeU's sitemap lists a recurring Nappulafutsal event (2023–2026) whose 2027 edition could not be read.
- fudisturnaus.com `/api/v1/public/tournaments/<id>` surfaced small club events missing from the Palloliitto list (Noormarkku Cup, Pomarkku Cup, Mainio-turnaus, GP-Cup Masku); web search for these clubs returned mostly generic results.
- laihianluja.fi works only with the `www.` prefix.

## Club check findings (pohjoinen, 2026-12-26)
- KPV (kpv.fi, Jopox) runs three yearly indoor tournaments for 4v4/5v5 age groups at Kippari-halli: Mehiläinen Helmicup, Villi Kevätturnaus, POP Pankki Lakeus Cup. Info (`/seura/<id>/info`) and registration (`/seura/<id>/ilmoittautuminen`) subpages hold dates, fees and games; the parent menu page only says "Tiedot ja ilmoittautuminen omilla alasivuillaan".
- WordPress club sites expose `/wp-sitemap.xml` (an index; open the child sitemaps) and answer plain curl; Jopox sites list tournaments in the left menu. otp.fi only has the 2025 Jouluturnaus invitation online.
- League-style series (Kempele Talviliiga, Tervarit Junnuliiga/Miniliiga, Kainuun Nappulaliiga, Santa Claus Liiga) are not added as tournaments.
- fudisturnaus.com list: no new Pohjoinen events beyond Ajax Kinkunsulatteluturnaus (26.12.2026, past).

## Palloliitto per-tournament info pages (found 2026-12-29)
`https://tulospalvelu.palloliitto.fi/tournaments/%C2%A7<clubId>_<nnnn>/info` lists a club's registered tournaments;
numbering runs sequentially per club, so a club's tournaments can be enumerated, and the page text carries the
organiser's description. Worked for some clubs (FC Kontu, FC Lahti, Loviisa); others return nothing.
Headless Chromium here needs `executablePath` (e.g. /opt/pw-browsers/chromium-1243/chrome-linux64/chrome).
Cloudflare-protected club sites (kapylanpallo.fi, tikkurilacup.fi, pingviinicup.fi) were readable with WebFetch.

## Platform notes from the club check, länsi, 2026-12-30
- Cup Manager sites (`<name>.cupmanager.net`, often fronted by `<name>.cups.nu`): the "Turnausinfo" page lists every series with day, fee and match length, and "Sarjat" the contacts. Worked in a headless browser; found Ylivieska Cup 2027, which was on no list.
- GameResultsOnline club pages (`gameresultsonline.com/<club-slug>`) list every tournament of a club, but also ice hockey etc.: check the sport before adding (Vaasan Sport's Eagles Cup is ice hockey).
- fudisturnaus.com public API compared with our data on 2026-12-30: no west-area tournament missing.
- Torneopal tournament sites (`kinkkupalaa.torneopal.fi`) can hold an adult tournament that the organiser's club page lists only for the past year.

import Link from "next/link";
import { CHANGE_FIELDS, GROUPS, formatValue, groupOf, summarize, weekOf, type Change, type Group } from "@/lib/changes";
import { formatDateRange } from "@/lib/dates";
import { BackLink, Eyebrow, PageTitle } from "@/components/ui/Text";
import { Paper } from "@/components/ui/Ticket";

/** The change log: changes grouped by week, then by kind (new tournaments, dates, registration...). */
export function ChangeLog({ changes }: { changes: Change[] }) {
  const weeks = new Map<string, Change[]>();
  for (const c of changes) {
    const { monday } = weekOf(c.date);
    weeks.set(monday, [...(weeks.get(monday) ?? []), c]);
  }

  return (
    <article className="space-y-8">
      <BackLink />
      <header>
        <PageTitle compact>Muutokset</PageTitle>
        <p className="mt-1 text-small text-line">Uudet turnaukset ja muuttuneet tiedot viikoittain. Tiedot tarkistetaan automaattisesti turnausten omilta sivuilta.</p>
      </header>
      {changes.length > 0 && <Eyebrow>Viimeisin päivitys {formatDateRange(changes[0].date, null)}</Eyebrow>}
      {changes.length === 0 && <p className="text-line">Muutoshistoria alkaa ensimmäisestä automaattisesta päivityksestä.</p>}
      {[...weeks].map(([monday, list]) => {
        const sunday = new Date(monday + "T12:00:00Z");
        sunday.setUTCDate(sunday.getUTCDate() + 6);
        const byGroup = new Map<Group, Change[]>();
        for (const c of list) byGroup.set(groupOf(c), [...(byGroup.get(groupOf(c)) ?? []), c]);
        return (
          <section key={monday}>
            <Eyebrow as="h2">
              Viikko {weekOf(monday).week} · {formatDateRange(monday, sunday.toISOString().slice(0, 10))}
            </Eyebrow>
            <p className="mb-3 mt-1 text-small text-paper">{summarize(list).map((p) => p.label).join(" · ")}</p>
            <div className="space-y-4">
              {(Object.keys(GROUPS) as Group[]).filter((g) => byGroup.get(g)).map((g) => (
                <Paper key={g} className="p-4">
                  <h3 className="mb-1 font-bold">{GROUPS[g]} <span className="font-mono text-small font-normal text-muted">{byGroup.get(g)!.length}</span></h3>
                  <ul>
                    {byGroup.get(g)!.map((c, i) => (
                      <li key={`${c.id}-${c.year}-${i}`} className="border-b border-dashed border-line py-2 last:border-0">
                        <span className="mr-2 font-mono text-caption text-muted">{c.date.slice(8).replace(/^0/, "")}.{c.date.slice(5, 7).replace(/^0/, "")}.</span>
                        <Link href={`/turnaus/${c.id}`} className="font-medium underline decoration-line underline-offset-2">{c.name}</Link>
                        {c.kind === "new_edition" && <span className="text-small text-muted"> · vuoden {c.year} turnaus julkaistu</span>}
                        {c.fields.length > 0 && (
                          <ul className="mt-0.5 text-small text-muted">
                            {c.fields.map((f) => (
                              <li key={f.field}>
                                {CHANGE_FIELDS[f.field]}: {formatValue(f.field, f.old)} → <span className="font-medium text-ink">{formatValue(f.field, f.new)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </Paper>
              ))}
            </div>
          </section>
        );
      })}
    </article>
  );
}

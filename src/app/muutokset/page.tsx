import type { Metadata } from "next";
import Link from "next/link";
import { CHANGE_FIELDS, GROUPS, formatValue, groupOf, summarize, weekOf, type Change, type Group } from "@/lib/changes";
import { loadChanges } from "@/lib/data";
import { formatDateRange } from "@/lib/logic";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Muutokset – Turnauskalenteri" };

export default async function ChangesPage() {
  const changes = await loadChanges();
  const weeks = new Map<string, Change[]>();
  for (const c of changes) {
    const { monday } = weekOf(c.date);
    weeks.set(monday, [...(weeks.get(monday) ?? []), c]);
  }

  return (
    <article className="space-y-8">
      <Link href="/" className="inline-flex h-11 items-center text-sm text-accent">← Kaikki turnaukset</Link>
      <header>
        <h1 className="text-3xl font-bold leading-tight">Muutokset</h1>
        <p className="mt-1 text-sm text-line">Uudet turnaukset ja muuttuneet tiedot viikoittain. Tiedot tarkistetaan automaattisesti turnausten omilta sivuilta.</p>
      </header>
      {changes.length > 0 && <p className="font-mono text-xs uppercase tracking-widest text-accent">Viimeisin päivitys {formatDateRange(changes[0].date, null)}</p>}
      {changes.length === 0 && <p className="text-line">Muutoshistoria alkaa ensimmäisestä automaattisesta päivityksestä.</p>}
      {[...weeks].map(([monday, list]) => {
        const sunday = new Date(monday + "T12:00:00Z");
        sunday.setUTCDate(sunday.getUTCDate() + 6);
        const byGroup = new Map<Group, Change[]>();
        for (const c of list) byGroup.set(groupOf(c), [...(byGroup.get(groupOf(c)) ?? []), c]);
        return (
          <section key={monday}>
            <h2 className="font-mono text-xs uppercase tracking-widest text-accent">
              Viikko {weekOf(monday).week} · {formatDateRange(monday, sunday.toISOString().slice(0, 10))}
            </h2>
            <p className="mb-3 mt-1 text-sm text-paper">{summarize(list).map((p) => p.label).join(" · ")}</p>
            <div className="space-y-4">
              {(Object.keys(GROUPS) as Group[]).filter((g) => byGroup.get(g)).map((g) => (
                <div key={g} className="rounded-xl bg-paper p-4 text-ink">
                  <h3 className="mb-1 font-bold">{GROUPS[g]} <span className="font-mono text-sm font-normal text-muted">{byGroup.get(g)!.length}</span></h3>
                  <ul>
                    {byGroup.get(g)!.map((c, i) => (
                      <li key={`${c.id}-${c.year}-${i}`} className="border-b border-dashed border-line py-2 last:border-0">
                        <span className="mr-2 font-mono text-xs text-muted">{c.date.slice(8).replace(/^0/, "")}.{c.date.slice(5, 7).replace(/^0/, "")}.</span>
                        <Link href={`/turnaus/${c.id}`} className="font-medium underline decoration-line underline-offset-2">{c.name}</Link>
                        {c.kind === "new_edition" && <span className="text-sm text-muted"> · vuoden {c.year} turnaus julkaistu</span>}
                        {c.fields.length > 0 && (
                          <ul className="mt-0.5 text-sm text-muted">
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
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </article>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTournaments } from "@/lib/data";
import { daysUntil, formatDateRange, registrationState, ticketStub, todayHelsinki, toRows, weekdays } from "@/lib/logic";
import { RegStamp } from "@/components/Stamp";
import { RegTimeline } from "@/components/RegTimeline";
import { ViewTransition } from "react";
import { ActionBar } from "@/components/ActionBar";
import { RichText } from "@/components/RichText";
import { Contacts } from "@/components/Contacts";
import { toClientRow } from "@/lib/clientRow";

export const revalidate = 3600;

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return value ? (
      <div className="grid gap-0.5 border-b border-dashed border-line py-2.5 text-sm sm:grid-cols-3 sm:gap-2">
        <dt className="font-mono text-xs uppercase tracking-wider text-muted">{label}</dt>
        <dd className="sm:col-span-2">{value}</dd>
      </div>
    ) : null;
}

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tournament = (await loadTournaments()).find((s) => s.id === id);
  if (!tournament) notFound();
  const today = todayHelsinki();
  const row = toRows([tournament], today)[0];
  const past = tournament.editions.filter((e) => e !== row?.edition).sort((a, b) => b.year - a.year);
  const e = row?.edition;
  const stub = e ? ticketStub(e.start_date, e.end_date) : null;
  const regState = row ? registrationState(row, today) : "unknown";

  return (
    <article className="space-y-6">
      <Link href="/" className="inline-flex h-11 items-center text-sm text-accent">← Kaikki turnaukset</Link>
      <header>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{tournament.name}</h1>
        <p className="mt-1 text-line">{[tournament.city, tournament.region].filter(Boolean).join(", ")}</p>
      </header>

      {e && row && (
        <ViewTransition name={`ticket-${row.id}`} share="ticket" default="none">
        <section className="overflow-hidden rounded-xl bg-paper text-ink">
          <div className="flex items-stretch border-b-2 border-dashed border-line">
            <div className="flex w-[92px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-stub-line bg-stub py-3 text-center">
              <p className={`whitespace-nowrap font-bold leading-tight ${stub?.long ? "text-base" : "text-2xl"}`}>{stub?.day}</p>
              <p className="mt-0.5 text-[13px] text-stub-ink">{stub?.month}</p>
            </div>
            <div className="min-w-0 flex-1 px-4 py-3">
              <h2 className="font-bold">{[weekdays(e.start_date, e.end_date), formatDateRange(e.start_date, e.end_date)].filter(Boolean).join(" ")}</h2>
              <div className="mt-1.5">
                <RegStamp large state={regState} status={e.status} days={daysUntil(today, e.registration_deadline)} opens={e.registration_opens} />
              </div>
            </div>
          </div>
          <div className="px-4">
            {(regState === "open" || regState === "closing_soon") && e.registration_deadline && e.start_date && (
              <RegTimeline today={today} deadline={e.registration_deadline} start={e.start_date} />
            )}
          </div>
          <div className="px-4 pb-4">
          <dl>
            <Field label="Ilmoittautuminen alkaa" value={e.registration_opens && formatDateRange(e.registration_opens, null)} />
            <Field label="Ilmoittautuminen päättyy" value={e.registration_deadline && formatDateRange(e.registration_deadline, null)} />
            <Field label="Ikäluokat ja sarjat" value={e.categories_text && <RichText text={e.categories_text} />} />
            <Field label="Taso" value={e.level_text && <RichText text={e.level_text} />} />
            <Field label="Ottelut" value={e.games_text && <RichText text={e.games_text} />} />
            <Field label="Tulokset" value={e.results_text && <RichText text={e.results_text} />} />
            <Field label="Osallistumismaksu" value={e.fee_text && <RichText text={e.fee_text} />} />
            <Field label="Majoitus ja ruokailut" value={e.packages_text && <RichText text={e.packages_text} />} />
            <Field label="Peruutus ja maksuehdot" value={e.terms_text && <RichText text={e.terms_text} />} />
            <Field label="Joukkueita" value={e.team_count_text} />
            <Field label="Järjestäjä" value={tournament.organizer.name} />
            <Field label="Yhteystiedot" value={e.contacts.length > 0 && <Contacts contacts={e.contacts} />} />
            <Field label="Pelipaikat" value={tournament.venues.join(", ")} />
            <Field label="Lisätietoja" value={e.notes && <RichText text={e.notes} />} />
          </dl>
          <div className="mt-4">
            <ActionBar row={toClientRow(row)} sourceUrl={e.sources[0]?.url} />
          </div>
          </div>
        </section>
        </ViewTransition>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="mb-2 font-mono text-xs uppercase tracking-widest text-accent">Aiemmat vuodet</h2>
          <ul className="text-sm text-line">
            {past.map((p) => (
              <li key={p.year}>{p.year}: {formatDateRange(p.start_date, p.end_date)}{p.team_count_text ? ` · ${p.team_count_text}` : ""}</li>
            ))}
          </ul>
        </section>
      )}

      {e && (
        <section className="text-xs text-line">
          <h2 className="mb-1 font-mono uppercase tracking-widest text-accent">Lähteet</h2>
          <ul>
            {e.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all underline">{s.url}</a> (tarkistettu {formatDateRange(s.accessed, null)})
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

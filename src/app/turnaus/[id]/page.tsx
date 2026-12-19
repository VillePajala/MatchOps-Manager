import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTournaments } from "@/lib/data";
import { formatDateRange, registrationState, ticketStub, todayHelsinki, toRows } from "@/lib/logic";
import { RegistrationBadge } from "../../RegistrationBadge";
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
  const stub = e ? ticketStub(e.start_date, e.end_date, today) : null;

  return (
    <article className="space-y-6">
      <Link href="/" className="inline-flex h-11 items-center text-sm text-accent">← Kaikki turnaukset</Link>
      <header>
        <h1 className="text-3xl font-bold leading-tight md:text-4xl">{tournament.name}</h1>
        <p className="mt-1 text-line">{[tournament.city, tournament.region].filter(Boolean).join(", ")}</p>
      </header>

      {e && row && (
        <section className="overflow-hidden rounded-xl bg-paper text-ink">
          <div className="flex items-center gap-4 border-b-2 border-dashed border-line px-4 py-3">
            <div className="text-center">
              <p className="font-mono text-[11px] text-muted">{stub?.mon}</p>
              <p className="text-3xl font-bold leading-none">{stub?.day}</p>
              <p className="font-mono text-[11px] text-muted">{stub?.len}</p>
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{formatDateRange(e.start_date, e.end_date)}</h2>
              <div className="mt-1"><RegistrationBadge state={registrationState(row, today)} /></div>
            </div>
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

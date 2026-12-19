import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTournaments } from "@/lib/data";
import { formatDateRange, registrationState, todayHelsinki, toRows } from "@/lib/logic";
import { RegistrationBadge } from "../../RegistrationBadge";

export const revalidate = 3600;

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return value ? (
      <div className="grid grid-cols-3 gap-2 border-b border-slate-100 py-2 text-sm">
        <dt className="text-slate-500">{label}</dt>
        <dd className="col-span-2">{value}</dd>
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

  return (
    <article className="space-y-6">
      <Link href="/" className="text-sm text-emerald-700">← Kaikki turnaukset</Link>
      <header>
        <h1 className="text-2xl font-bold">{tournament.name}</h1>
        <p className="text-slate-600">{[tournament.city, tournament.region].filter(Boolean).join(", ")}</p>
      </header>

      {e && row && (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{e.year}</h2>
            <RegistrationBadge state={registrationState(row, today)} />
          </div>
          <dl>
            <Field label="Ajankohta" value={formatDateRange(e.start_date, e.end_date)} />
            <Field label="Ilmoittautuminen alkaa" value={e.registration_opens && formatDateRange(e.registration_opens, null)} />
            <Field label="Ilmoittautuminen päättyy" value={e.registration_deadline && formatDateRange(e.registration_deadline, null)} />
            <Field label="Ikäluokat ja sarjat" value={e.categories_text} />
            <Field label="Osallistumismaksu" value={e.fee_text} />
            <Field label="Majoitus ja ruokailut" value={e.packages_text} />
            <Field label="Joukkueita" value={e.team_count_text} />
            <Field label="Järjestäjä" value={tournament.organizer.name} />
            <Field label="Pelipaikat" value={tournament.venues.join(", ")} />
            <Field label="Lisätietoja" value={e.notes} />
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            {e.registration_url && (
              <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white">
                Ilmoittaudu
              </a>
            )}
            {e.official_url && (
              <a href={e.official_url} target="_blank" rel="noopener noreferrer" className="rounded-md border border-slate-300 px-4 py-2 text-sm">
                Turnauksen sivut
              </a>
            )}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section>
          <h2 className="mb-2 font-semibold">Aiemmat vuodet</h2>
          <ul className="text-sm text-slate-600">
            {past.map((p) => (
              <li key={p.year}>{p.year}: {formatDateRange(p.start_date, p.end_date)}{p.team_count_text ? ` · ${p.team_count_text}` : ""}</li>
            ))}
          </ul>
        </section>
      )}

      {e && (
        <section className="text-xs text-slate-500">
          <h2 className="mb-1 font-semibold">Lähteet</h2>
          <ul>
            {e.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">{s.url}</a> (tarkistettu {formatDateRange(s.accessed, null)})
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

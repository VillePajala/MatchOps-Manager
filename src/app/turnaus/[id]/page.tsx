import Link from "next/link";
import { notFound } from "next/navigation";
import { loadTournaments } from "@/lib/data";
import { ageChips, daysUntil, formatDateRange, registrationState, ticketStub, todayHelsinki, toRows, weekdays } from "@/lib/logic";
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
    <div className="grid gap-1 border-b border-dashed border-line py-3 last:border-0 sm:grid-cols-3 sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</dt>
      <dd className="text-[15px] leading-relaxed sm:col-span-2">{value}</dd>
    </div>
  ) : null;
}

/** A group of fields under a heading; hidden when none of its fields has a value. */
function Group({ title, children, show }: { title: string; children: React.ReactNode; show: unknown }) {
  if (!show) return null;
  return (
    <section className="pt-5">
      <h3 className="flex items-center gap-2 text-[17px] font-bold">
        <span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />
        {title}
      </h3>
      <dl className="mt-1">{children}</dl>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string | null }) {
  return value ? (
    <div className="rounded-lg bg-white px-3 py-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
      <p className="mt-0.5 text-[15px] font-bold leading-snug">{value}</p>
    </div>
  ) : null;
}

const host = (url: string) => {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, "");
    return u.hostname.replace(/^www\./, "") + (path && path !== "/" ? ` › ${decodeURIComponent(path.split("/").filter(Boolean).at(-1) ?? "")}` : "");
  } catch {
    return url;
  }
};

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
  const timeline = !!(e && (regState === "open" || regState === "closing_soon") && e.registration_deadline && e.start_date);
  const fee = e?.fee_min_eur ? `${e.fee_min_eur}${e.fee_max_eur && e.fee_max_eur !== e.fee_min_eur ? `–${e.fee_max_eur}` : ""} €` : null;
  const ages = e ? ageChips(e.categories, 4).join(", ") || null : null;
  const place = tournament.venues[0] ?? ([tournament.city, tournament.surface === "indoor" ? "halli" : tournament.surface === "outdoor" ? "ulkokenttä" : null].filter(Boolean).join(", ") || null);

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
              <p className={`whitespace-nowrap font-bold leading-tight ${stub?.long ? "text-[15px]" : "text-[22px]"}`}>{stub?.day}</p>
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
            {timeline && <RegTimeline today={today} deadline={e.registration_deadline!} start={e.start_date!} />}
          </div>
          <div className="px-4 pb-4">
          {(fee || ages || place) && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Fact label="Hinta" value={fee} />
              <Fact label="Ikäluokat" value={ages} />
              <div className="col-span-2 empty:hidden">{place && <Fact label="Pelipaikka" value={place} />}</div>
            </div>
          )}
          {!timeline && (e.registration_opens || e.registration_deadline) && (
            <dl className="mt-2">
              <Field label="Ilmoittautuminen alkaa" value={e.registration_opens && formatDateRange(e.registration_opens, null)} />
              <Field label="Ilmoittautuminen päättyy" value={e.registration_deadline && formatDateRange(e.registration_deadline, null)} />
            </dl>
          )}
          <Group title="Pelit" show={e.categories_text || e.level_text || e.games_text || e.results_text || e.team_count_text}>
            <Field label="Ikäluokat ja sarjat" value={e.categories_text && <RichText text={e.categories_text} />} />
            <Field label="Taso" value={e.level_text && <RichText text={e.level_text} />} />
            <Field label="Ottelut" value={e.games_text && <RichText text={e.games_text} />} />
            <Field label="Tulokset" value={e.results_text && <RichText text={e.results_text} />} />
            <Field label="Joukkueita" value={e.team_count_text} />
          </Group>
          <Group title="Hinta ja ehdot" show={e.fee_text || e.packages_text || e.terms_text}>
            <Field label="Osallistumismaksu" value={e.fee_text && <RichText text={e.fee_text} />} />
            <Field label="Majoitus ja ruokailut" value={e.packages_text && <RichText text={e.packages_text} />} />
            <Field label="Peruutus ja maksuehdot" value={e.terms_text && <RichText text={e.terms_text} />} />
          </Group>
          <Group title="Paikka ja järjestäjä" show={true}>
            <Field label="Pelipaikat" value={tournament.venues.join(", ")} />
            <Field label="Järjestäjä" value={tournament.organizer.name} />
            <Field label="Yhteystiedot" value={e.contacts.length > 0 && <Contacts contacts={e.contacts} />} />
          </Group>
          {e.notes && (
            <section className="pt-5">
              <h3 className="flex items-center gap-2 text-[17px] font-bold">
                <span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />
                Lisätietoja
              </h3>
              <div className="mt-2 text-[15px]"><RichText text={e.notes} /></div>
            </section>
          )}
          <div className="mt-5">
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
          <ul className="space-y-1.5">
            {e.sources.map((s) => (
              <li key={s.url} className="flex min-w-0 items-baseline gap-2">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate text-sm text-paper underline decoration-line/50 underline-offset-2">{host(s.url)}</a>
                <span className="shrink-0">tarkistettu {formatDateRange(s.accessed, null)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

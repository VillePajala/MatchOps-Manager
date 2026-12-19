import Link from "next/link";
import { loadTournaments } from "@/lib/data";
import { applyFilters, formatDateRange, registrationState, todayHelsinki, toRows, type Filters } from "@/lib/logic";
import { RegistrationBadge } from "./RegistrationBadge";

export const revalidate = 3600;

type SP = Promise<Record<string, string | string[] | undefined>>;

function str(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.trim() ? s.trim() : undefined;
}

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const today = todayHelsinki();
  const rows = toRows(await loadTournaments(), today);

  const by = Number(str(sp.ikaluokka));
  const filters: Filters = {
    q: str(sp.q),
    birthYear: Number.isInteger(by) && by > 1990 ? by : undefined,
    gender: str(sp.sukupuoli) === "T" ? "T" : str(sp.sukupuoli) === "P" ? "P" : undefined,
    region: str(sp.maakunta),
    surface: str(sp.kentta) === "indoor" ? "indoor" : str(sp.kentta) === "outdoor" ? "outdoor" : undefined,
    month: str(sp.kuukausi)?.match(/^\d{4}-\d{2}$/) ? str(sp.kuukausi) : undefined,
    openOnly: str(sp.auki) === "1",
  };
  const shown = applyFilters(rows, filters, today);
  const regions = [...new Set(rows.map((r) => r.region).filter((r): r is string => !!r))].sort((a, b) => a.localeCompare(b, "fi"));
  const thisYear = Number(today.slice(0, 4));
  const birthYears = Array.from({ length: 14 }, (_, i) => thisYear - 6 - i);

  const select = "rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm";
  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-bold">Jalkapalloturnaukset Suomessa</h1>
        <p className="mt-1 text-slate-600">
          Löydä joukkueellesi sopiva turnaus: ikäluokat, päivämäärät, hinnat ja suorat linkit ilmoittautumiseen.
        </p>
      </section>

      <form className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-4" method="get">
        <input name="q" defaultValue={filters.q} placeholder="Hae nimellä tai paikkakunnalla" className={`${select} col-span-2`} />
        <select name="ikaluokka" defaultValue={filters.birthYear ?? ""} className={select}>
          <option value="">Kaikki ikäluokat</option>
          {birthYears.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        <select name="sukupuoli" defaultValue={filters.gender ?? ""} className={select}>
          <option value="">Pojat ja tytöt</option>
          <option value="P">Pojat</option>
          <option value="T">Tytöt</option>
        </select>
        <select name="maakunta" defaultValue={filters.region ?? ""} className={select}>
          <option value="">Koko Suomi</option>
          {regions.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <select name="kentta" defaultValue={filters.surface ?? ""} className={select}>
          <option value="">Ulko- ja halliturnaukset</option>
          <option value="outdoor">Ulkona</option>
          <option value="indoor">Hallissa</option>
        </select>
        <input type="month" name="kuukausi" defaultValue={filters.month} className={select} aria-label="Kuukausi" />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="auki" value="1" defaultChecked={filters.openOnly} />
          Vain ilmoittautuminen auki
        </label>
        <div className="col-span-2 flex gap-2 md:col-span-4">
          <button className="rounded-md bg-emerald-700 px-4 py-1.5 text-sm font-medium text-white">Hae</button>
          <Link href="/" className="rounded-md px-3 py-1.5 text-sm text-slate-600">Tyhjennä</Link>
        </div>
      </form>

      <p className="text-sm text-slate-500">{shown.length} / {rows.length} turnausta</p>

      <ul className="space-y-3">
        {shown.map((r) => (
          <li key={r.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link href={`/turnaus/${r.id}`} className="text-lg font-semibold hover:underline">{r.name}</Link>
                <p className="text-sm text-slate-600">
                  {formatDateRange(r.edition.start_date, r.edition.end_date)}
                  {r.city ? ` · ${r.city}` : ""}
                  {r.surface === "indoor" ? " · Halli" : ""}
                </p>
              </div>
              <RegistrationBadge state={registrationState(r, today)} />
            </div>
            {r.edition.categories_text && <p className="mt-2 text-sm">{r.edition.categories_text}</p>}
            <div className="mt-2 flex flex-wrap gap-3 text-sm">
              {r.edition.fee_text && <span className="text-slate-600">{r.edition.fee_text}</span>}
              {r.edition.registration_deadline && (
                <span className="text-slate-600">DL {formatDateRange(r.edition.registration_deadline, null)}</span>
              )}
              {r.edition.registration_url && (
                <a href={r.edition.registration_url} target="_blank" rel="noopener noreferrer" className="font-medium text-emerald-700 hover:underline">
                  Ilmoittaudu →
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="text-slate-500">Ei turnauksia näillä hakuehdoilla.</p>}
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import type { ClientRow } from "@/lib/clientRow";
import { downloadIcs } from "@/lib/ics";
import { daysUntil, registrationState } from "@/lib/logic";
import { changedLabels, snapshotOf } from "@/lib/snapshot";
import { follow, patchFollow, unfollow, useHydrated, useUserData, type Follow } from "@/lib/store";
import { TournamentCard } from "./TournamentCard";

type Props = { rows: ClientRow[]; today: string; sharedIds: string[] };
type Item = { row: ClientRow; f: Follow; changes: string[] };

const full = (r: ClientRow) => ({ ...r.edition, sources: [], notes: null });

export function FollowedView({ rows, today, sharedIds }: Props) {
  const { follows } = useUserData();
  const hydrated = useHydrated();
  const byId = new Map(rows.map((r) => [r.id, r]));

  const items: Item[] = Object.entries(follows)
    .map(([id, f]) => ({ row: byId.get(id), f }))
    .filter((x): x is { row: ClientRow; f: Follow } => !!x.row)
    .map((x) => ({ ...x, changes: changedLabels(x.f.seen, full(x.row)) }));
  const gone = Object.keys(follows).filter((id) => !byId.has(id));

  const needsAction = (i: Item) => {
    if (i.changes.length) return true;
    if (i.f.status === "registered") return false;
    const s = registrationState(i.row, today);
    return s === "closing_soon";
  };
  const waiting = (i: Item) => {
    const s = registrationState(i.row, today);
    return !i.row.edition.start_date || s === "not_open_yet";
  };
  const action = items.filter(needsAction);
  const rest = items.filter((i) => !needsAction(i));
  const registered = rest.filter((i) => i.f.status === "registered");
  const interested = rest.filter((i) => i.f.status !== "registered" && !waiting(i));
  const pending = rest.filter((i) => i.f.status !== "registered" && waiting(i));

  const shared = sharedIds.map((id) => byId.get(id)).filter((r): r is ClientRow => !!r);
  const sharedNew = shared.filter((r) => !follows[r.id]);

  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/seuratut?jaa=${items.map((i) => i.row.id).join(",")}`;
    const text = "Seuraamamme jalkapalloturnaukset";
    if (navigator.share) {
      try { await navigator.share({ title: text, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    }
  };

  if (!hydrated) return <p className="py-10 text-center text-slate-400">Ladataan…</p>;

  return (
    <div className="space-y-6">
      {sharedNew.length > 0 && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
          <p className="text-sm">Sinulle jaettiin {shared.length} turnausta.</p>
          <button
            className="mt-2 h-11 w-full rounded-xl bg-sky-700 font-medium text-white"
            onClick={() => sharedNew.forEach((r) => follow(r.id, snapshotOf(full(r))))}
          >
            Seuraa kaikkia ({sharedNew.length})
          </button>
        </div>
      )}

      {items.length === 0 && gone.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-600">
          <p className="text-3xl">☆</p>
          <p className="mt-2">Et seuraa vielä yhtään turnausta.</p>
          <p className="text-sm">Paina tähteä turnauksen kohdalla, niin näet täällä takarajat ja muutokset.</p>
          <Link href="/" className="mt-4 inline-block rounded-xl bg-emerald-700 px-4 py-2.5 font-medium text-white">Selaa turnauksia</Link>
        </div>
      ) : (
        <>
          <div className="flex gap-2">
            <button onClick={() => downloadIcs(items.map((i) => i.row), "turnaukset.ics")} className="h-11 flex-1 rounded-xl border border-slate-300 bg-white text-sm font-medium">
              📅 Kalenteriin
            </button>
            <button onClick={share} className="h-11 flex-1 rounded-xl border border-slate-300 bg-white text-sm font-medium">
              {copied ? "Linkki kopioitu ✓" : "↗ Jaa lista"}
            </button>
          </div>
          <Section title="Vaatii huomiota" hint="Takaraja lähellä tai tiedot muuttuneet" items={action} today={today} />
          <Section title="Ilmoittauduttu" items={registered} today={today} />
          <Section title="Kiinnostaa" items={interested} today={today} />
          <Section title="Odottaa tietoja" hint="Päivämäärät tai ilmoittautuminen eivät vielä auki" items={pending} today={today} />
          {gone.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Päättyneet</h2>
              <ul className="space-y-1 text-sm text-slate-500">
                {gone.map((id) => (
                  <li key={id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2">
                    {id}
                    <button onClick={() => unfollow(id)} className="text-slate-400">Poista</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}

function Section({ title, hint, items, today }: { title: string; hint?: string; items: Item[]; today: string }) {
  if (!items.length) return null;
  const sorted = [...items].sort((a, b) => (a.row.edition.start_date ?? "9999").localeCompare(b.row.edition.start_date ?? "9999"));
  return (
    <section>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title} ({items.length})</h2>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
      <ul className="mt-2 space-y-2">
        {sorted.map((i) => (
          <TournamentCard key={i.row.id} row={i.row} today={today}>
            <FollowControls item={i} today={today} />
          </TournamentCard>
        ))}
      </ul>
    </section>
  );
}

function FollowControls({ item, today }: { item: Item; today: string }) {
  const { row, f, changes } = item;
  const [noteOpen, setNoteOpen] = useState(!!f.note);
  const dl = daysUntil(today, row.edition.registration_deadline);
  const seg = (active: boolean) => `h-9 flex-1 rounded-lg text-sm ${active ? "bg-white font-semibold shadow-sm" : "text-slate-600"}`;
  return (
    <div className="space-y-2 border-t border-slate-100 px-3 pb-3 pt-2">
      <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
        <button className={seg(f.status === "interested")} onClick={() => patchFollow(row.id, { status: "interested" })}>Kiinnostaa</button>
        <button className={seg(f.status === "registered")} onClick={() => patchFollow(row.id, { status: "registered" })}>✓ Ilmoittauduttu</button>
      </div>
      {f.status !== "registered" && row.edition.registration_url && dl !== null && dl >= 0 && (
        <a href={row.edition.registration_url} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center justify-center rounded-xl bg-emerald-700 text-sm font-medium text-white">
          Ilmoittaudu · aikaa {dl} pv
        </a>
      )}
      {changes.length > 0 && (
        <button onClick={() => patchFollow(row.id, { seen: snapshotOf(full(row)) })} className="h-9 w-full rounded-xl border border-violet-200 text-sm text-violet-800">
          Merkitse muutokset nähdyiksi
        </button>
      )}
      {noteOpen ? (
        <textarea
          defaultValue={f.note}
          onBlur={(e) => patchFollow(row.id, { note: e.target.value })}
          placeholder="Oma muistiinpano, esim. kysy valmentajalta, kimppakyydit…"
          rows={2}
          className="w-full rounded-xl border border-slate-300 p-2 text-base"
        />
      ) : (
        <button onClick={() => setNoteOpen(true)} className="text-sm text-slate-500">+ Lisää muistiinpano</button>
      )}
    </div>
  );
}

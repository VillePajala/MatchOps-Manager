import type { RegistrationState } from "@/lib/logic";

/** Registration state as a rubber stamp (straight; lands with a small thud, `.stamp` in globals.css). */
export function RegStamp({
  state, status, days, opens, large,
}: { state: RegistrationState; status: string; days: number | null; opens: string | null; large?: boolean }) {
  const base = `stamp inline-block whitespace-nowrap rounded font-mono font-medium uppercase tracking-[0.08em] ${large ? "px-2.5 py-1 text-[13px]" : "px-2 py-0.5 text-xs"}`;
  const short = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;
  if (status === "cancelled") return <span className={`${base} border-2 border-dashed border-flag text-flag`}>Peruttu</span>;
  if (status === "full") return <span className={`${base} border-[3px] border-double border-muted text-muted`}>Täynnä</span>;
  if (state === "open") return <span className={`${base} border-2 border-flag text-flag`}>Ilmo auki</span>;
  if (state === "closing_soon")
    return <span className={`${base} bg-accent text-ink`}>{days === 0 ? "Sulkeutuu tänään" : `Sulkeutuu ${days ?? ""} pv`}</span>;
  if (state === "not_open_yet")
    return <span className={`${base} border border-line text-muted`}>{opens ? `Ilmo alkaa ${short(opens)}` : "Ei vielä auki"}</span>;
  if (state === "closed") return <span className={`${base} border border-dashed border-muted text-muted`}>Ilmo suljettu</span>;
  return large ? <span className={`${base} border border-line text-muted`}>Ilmotieto puuttuu</span> : null;
}

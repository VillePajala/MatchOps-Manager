import type { RegistrationState } from "@/lib/logic";
import { Stamp } from "@/components/ui/Stamp";

const short = (d: string) => `${Number(d.slice(8))}.${Number(d.slice(5, 7))}.`;

/** Registration state as a rubber stamp. */
export function RegStamp({
  state, status, days, opens, large,
}: { state: RegistrationState; status: string; days: number | null; opens: string | null; large?: boolean }) {
  if (status === "cancelled") return <Stamp tone="cancelled" large={large}>Peruttu</Stamp>;
  if (status === "full") return <Stamp tone="full" large={large}>Täynnä</Stamp>;
  if (state === "open") return <Stamp tone="open" large={large}>Ilmo auki</Stamp>;
  if (state === "closing_soon") return <Stamp tone="closing" large={large}>{days === 0 ? "Sulkeutuu tänään" : `Sulkeutuu ${days ?? ""} pv`}</Stamp>;
  if (state === "not_open_yet") return <Stamp tone="pending" large={large}>{opens ? `Ilmo alkaa ${short(opens)}` : "Ei vielä auki"}</Stamp>;
  if (state === "closed") return <Stamp tone="closed" large={large}>Ilmo suljettu</Stamp>;
  return large ? <Stamp tone="pending" large>Ilmotieto puuttuu</Stamp> : null;
}

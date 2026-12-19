import type { RegistrationState } from "@/lib/logic";

const LABEL: Record<RegistrationState, [string, string]> = {
  open: ["Ilmoittautuminen auki", "bg-emerald-100 text-emerald-800"],
  closing_soon: ["Ilmoittautuminen sulkeutuu pian", "bg-amber-100 text-amber-800"],
  closed: ["Ilmoittautuminen suljettu", "bg-slate-200 text-slate-600"],
  not_open_yet: ["Ilmoittautuminen ei vielä auki", "bg-sky-100 text-sky-800"],
  unknown: ["Ilmoittautumistieto puuttuu", "bg-slate-100 text-slate-500"],
};

export function RegistrationBadge({ state }: { state: RegistrationState }) {
  const [text, cls] = LABEL[state];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{text}</span>;
}

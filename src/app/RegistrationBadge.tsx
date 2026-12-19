import type { RegistrationState } from "@/lib/logic";

const LABEL: Record<RegistrationState, [string, string]> = {
  open: ["Ilmoittautuminen auki", "bg-flag text-white font-bold"],
  closing_soon: ["Ilmoittautuminen sulkeutuu pian", "bg-accent text-ink font-bold"],
  closed: ["Ilmoittautuminen suljettu", "bg-line/40 text-muted"],
  not_open_yet: ["Ilmoittautuminen ei vielä auki", "border border-line text-muted"],
  unknown: ["Ilmoittautumistieto puuttuu", "bg-line/30 text-muted"],
};

export function RegistrationBadge({ state }: { state: RegistrationState }) {
  const [text, cls] = LABEL[state];
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${cls}`}>{text}</span>;
}

import type { ClientRow } from "./clientRow";

function esc(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
const d = (iso: string) => iso.replace(/-/g, "");
function nextDay(iso: string) {
  const t = new Date(iso + "T12:00:00Z");
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}

/** All-day events for tournaments and their registration deadlines. */
export function buildIcs(rows: ClientRow[], origin: string): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Turnauskalenteri//FI", "CALSCALE:GREGORIAN"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  for (const r of rows) {
    const e = r.edition;
    const url = `${origin}/turnaus/${r.id}`;
    if (e.start_date) {
      lines.push("BEGIN:VEVENT", `UID:${r.id}-${e.year}@turnauskalenteri`, `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${d(e.start_date)}`, `DTEND;VALUE=DATE:${d(nextDay(e.end_date ?? e.start_date))}`,
        `SUMMARY:${esc(r.name)}`, `LOCATION:${esc(r.city ?? "")}`, `URL:${url}`, `DESCRIPTION:${esc(url)}`, "END:VEVENT");
    }
    if (e.registration_deadline) {
      lines.push("BEGIN:VEVENT", `UID:${r.id}-${e.year}-dl@turnauskalenteri`, `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${d(e.registration_deadline)}`, `DTEND;VALUE=DATE:${d(nextDay(e.registration_deadline))}`,
        `SUMMARY:${esc("Ilmoittautuminen päättyy: " + r.name)}`, `URL:${url}`, "END:VEVENT");
    }
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcs(rows: ClientRow[], filename: string) {
  const blob = new Blob([buildIcs(rows, window.location.origin)], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

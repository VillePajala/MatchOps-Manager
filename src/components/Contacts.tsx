import type { Contact } from "@/lib/schema";

/** Contacts as published on the tournament's own page; tap to email or call. */
export function Contacts({ contacts }: { contacts: Contact[] }) {
  const btn = "inline-flex h-11 min-w-0 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink";
  return (
    <ul className="space-y-3">
      {contacts.map((c, i) => (
        <li key={i}>
          {(c.name || c.role) && (
            <p className="leading-snug">
              {c.name && <span className="font-medium">{c.name}</span>}
              {c.name && c.role && " · "}
              {c.role && <span className="text-muted">{c.role}</span>}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap gap-2">
            {c.email && (
              <a href={`mailto:${c.email}`} className={btn}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                <span className="truncate">{c.email}</span>
              </a>
            )}
            {c.phone && (
              <a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} className={btn}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                {c.phone}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

import type { Contact } from "@/lib/schema";
import { Button } from "@/components/ui/Button";
import { MailIcon, PhoneIcon } from "@/components/ui/icons";

/** Contacts as published on the tournament's own page; tap to email or call. */
export function Contacts({ contacts }: { contacts: Contact[] }) {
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
              <Button href={`mailto:${c.email}`}>
                <MailIcon />
                <span className="truncate">{c.email}</span>
              </Button>
            )}
            {c.phone && (
              <Button href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>
                <PhoneIcon />
                {c.phone}
              </Button>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

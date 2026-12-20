import { Eyebrow } from "@/components/ui/Text";

// Class names are written out in full so Tailwind generates them.
const COLORS = [
  ["ink", "bg-ink", "page"], ["ink-2", "bg-ink-2", "fields, chips on ink"], ["paper", "bg-paper", "tickets, panels"],
  ["surface", "bg-surface", "raised on paper"], ["stub", "bg-stub", "ticket stub"], ["stub-ink", "bg-stub-ink", "stub text"],
  ["stub-line", "bg-stub-line", "perforation"], ["line", "bg-line", "borders, quiet text on ink"],
  ["muted", "bg-muted", "quiet text on paper"], ["accent", "bg-accent", "actions, highlights"], ["flag", "bg-flag", "deadlines, warnings"],
] as const;
const TYPE = [
  ["display-lg", "text-display-lg"], ["display", "text-display"], ["date", "text-date"], ["subtitle", "text-subtitle"],
  ["heading", "text-heading"], ["base", "text-base"], ["body", "text-body"], ["small", "text-small"], ["meta", "text-meta"],
  ["caption", "text-caption"], ["micro", "text-micro"],
] as const;
const TRACKING = [
  ["caps-xs", "tracking-caps-xs"], ["caps-sm", "tracking-caps-sm"], ["caps", "tracking-caps"],
  ["caps-md", "tracking-caps-md"], ["caps-lg", "tracking-caps-lg"], ["caps-xl", "tracking-caps-xl"],
] as const;
const RADII = [["stamp", "rounded-stamp"], ["control", "rounded-control"], ["card", "rounded-card"], ["sheet", "rounded-sheet"]] as const;
const SHADOWS = [["ticket", "shadow-ticket"], ["ticket-hover", "shadow-ticket-hover"]] as const;

/** Every design token with its name, as defined in globals.css. */
export function Tokens() {
  return (
    <>
      <Block title="Värit">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {COLORS.map(([name, cls, use]) => (
            <div key={name} className="flex items-center gap-3">
              <span className={`size-11 shrink-0 rounded-control border border-line ${cls}`} />
              <span className="min-w-0 text-small"><span className="block font-mono">{name}</span><span className="text-line">{use}</span></span>
            </div>
          ))}
        </div>
      </Block>
      <Block title="Tekstikoot">
        {TYPE.map(([name, cls]) => (
          <p key={name} className={`${cls} truncate`}><span className="font-mono text-caption text-line">{name} </span>Hämeenlinna Cup</p>
        ))}
      </Block>
      <Block title="Kirjainväli (isot kirjaimet)">
        {TRACKING.map(([name, cls]) => <p key={name} className={`font-mono text-caption uppercase text-paper ${cls}`}>{name} Ilmoittautuminen</p>)}
      </Block>
      <Block title="Kulmat ja varjot">
        <div className="flex flex-wrap gap-4">
          {RADII.map(([name, cls]) => <span key={name} className={`flex size-20 items-end bg-paper p-2 font-mono text-micro text-ink ${cls}`}>{name}</span>)}
          {SHADOWS.map(([name, cls]) => <span key={name} className={`flex size-20 items-end rounded-card bg-paper p-2 font-mono text-micro text-ink ${cls}`}>{name}</span>)}
        </div>
      </Block>
    </>
  );
}

export function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <Eyebrow as="h2">{title}</Eyebrow>
      {children}
    </section>
  );
}

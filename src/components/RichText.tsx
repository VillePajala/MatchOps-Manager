import { formatText } from "@/lib/textFormat";

/** Long text fields as a readable list: dates in their own column, labels bold, closing note below. */
export function RichText({ text }: { text: string }) {
  const f = formatText(text);
  if (f.items.length === 1 && !f.heading && !f.footer) return <p className="leading-relaxed">{text}</p>;
  return (
    <div className="space-y-1.5">
      {f.heading && <p className="font-medium">{f.heading}</p>}
      <ul className="space-y-1">
        {f.items.map((it, i) => (
          <li key={i} className="flex gap-2.5 leading-relaxed">
            {it.date ? (
              <span className="w-14 shrink-0 font-mono text-[13px] text-muted">{it.date}</span>
            ) : (
              <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-muted/70" />
            )}
            <span className="min-w-0">
              {it.label && <span className="font-medium">{it.label}: </span>}
              {it.text}
            </span>
          </li>
        ))}
      </ul>
      {f.footer && <p className="text-muted">{f.footer}</p>}
    </div>
  );
}

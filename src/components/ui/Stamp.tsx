import { cx } from "./cx";

export type StampTone = "open" | "closing" | "pending" | "closed" | "cancelled" | "full";

const TONE: Record<StampTone, string> = {
  open: "border-2 border-flag text-flag",
  closing: "bg-accent text-ink",
  pending: "border border-line text-muted",
  closed: "border border-dashed border-muted text-muted",
  cancelled: "border-2 border-dashed border-flag text-flag",
  full: "border-3 border-double border-muted text-muted",
};

/** A rubber stamp (lands with a small thud, `.stamp` in globals.css). */
export function Stamp({ tone, large, children }: { tone: StampTone; large?: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cx(
        "stamp inline-block whitespace-nowrap rounded-stamp font-mono font-medium uppercase tracking-caps-sm",
        large ? "px-2.5 py-1 text-meta" : "px-2 py-0.5 text-caption",
        TONE[tone],
      )}
    >
      {children}
    </span>
  );
}

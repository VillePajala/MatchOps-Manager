import Link from "next/link";
import { cx } from "./cx";

type EyebrowProps = {
  children: React.ReactNode;
  /** accent on the ink page (default), line = quiet on ink, muted = on paper */
  tone?: "accent" | "line" | "muted";
  size?: "micro" | "caption" | "meta" | "inherit";
  /** mono caps (default) or sans semibold caps */
  font?: "mono" | "sans";
  /** letter spacing; defaults: mono "caps", sans "caps-sm" (consolidate? several values in use) */
  spacing?: "caps-xs" | "caps-sm" | "caps" | "caps-md" | "caps-lg" | "caps-xl";
  /** uppercase the text (default); off when the text is already uppercase */
  upper?: boolean;
  as?: "p" | "h2" | "span" | "dt";
  className?: string;
};

const SIZE = { micro: "text-micro", caption: "text-caption", meta: "text-meta", inherit: "" };
const SPACING = {
  "caps-xs": "tracking-caps-xs", "caps-sm": "tracking-caps-sm", caps: "tracking-caps",
  "caps-md": "tracking-caps-md", "caps-lg": "tracking-caps-lg", "caps-xl": "tracking-caps-xl",
};
const TONE = { accent: "text-accent", line: "text-line", muted: "text-muted" };

/** A small caps label above or beside content: section labels, counts, dates. */
export function Eyebrow({ children, tone = "accent", size = "caption", font = "mono", spacing, upper = true, as: Tag = "p", className }: EyebrowProps) {
  return (
    <Tag
      className={cx(
        font === "mono" ? "font-mono" : "font-semibold",
        SIZE[size],
        upper && "uppercase",
        SPACING[spacing ?? (font === "mono" ? "caps" : "caps-sm")],
        TONE[tone],
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** The page title. `compact` keeps it at phone size on wide screens too (consolidate?). */
export function PageTitle({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
  return <h1 className={cx("text-display font-bold leading-tight", !compact && "md:text-display-lg")}>{children}</h1>;
}

/** A section heading with the accent bar, used on paper. */
export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2 text-heading font-bold">
      <span aria-hidden="true" className="h-4 w-1 rounded-full bg-accent" />
      {children}
    </h3>
  );
}

/** "← Kaikki turnaukset": back to the list. */
export function BackLink({ href = "/", children = "← Kaikki turnaukset" }: { href?: string; children?: React.ReactNode }) {
  return <Link href={href} className="inline-flex h-11 items-center text-small text-accent">{children}</Link>;
}

/**
 * A dashed accent banner with an arrow: a hint the user can act on (link with `href`, or button with `onClick`).
 * `className` is for layout only.
 */
export function Callout({ href, onClick, children, className }: { href?: string; onClick?: () => void; children: React.ReactNode; className?: string }) {
  const cls = cx("flex min-h-11 w-full items-center justify-between gap-3 rounded-control border border-dashed border-accent px-3 py-2.5 text-left text-small", className);
  const arrow = <span aria-hidden="true" className="shrink-0 text-accent">→</span>;
  return href ? (
    <Link href={href} className={cls}>{children}{arrow}</Link>
  ) : (
    <button type="button" onClick={onClick} className={cx(cls, "text-accent")}>{children}{arrow}</button>
  );
}

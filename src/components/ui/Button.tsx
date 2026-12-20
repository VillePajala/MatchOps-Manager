import Link from "next/link";
import { cx } from "./cx";

export type ButtonVariant = "accent" | "dark" | "dark-2" | "secondary" | "outline-accent";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  accent: "bg-accent font-bold text-ink", // the main action
  dark: "bg-ink font-bold text-paper", // main action on paper
  "dark-2": "bg-ink-2 font-bold text-paper", // fallback action (e.g. only a source link)
  secondary: "border border-line bg-surface font-medium text-ink",
  "outline-accent": "border border-accent text-accent",
};
const SIZE: Record<ButtonSize, string> = {
  sm: "min-h-8 rounded-stamp px-2 text-caption", // inline, inside a line of text
  md: "h-11 rounded-control px-3 text-small", // standard (44px tap target)
  lg: "h-12 rounded-control px-4 text-base", // primary action at the bottom of a view
};

type Common = { variant?: ButtonVariant; size?: ButtonSize; className?: string; children: React.ReactNode };
type AsButton = Common & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };
type AsLink = Common & { href: string; external?: boolean };

/**
 * A button, or a link that looks like one (pass `href`; `external` opens a new tab).
 * `className` is for layout only (margins, flex-1, w-full), never for colours or sizes.
 */
export function Button(props: AsButton | AsLink) {
  const { variant = "secondary", size = "md", className, children } = props;
  const cls = cx(
    "inline-flex min-w-0 items-center justify-center gap-1.5 whitespace-nowrap normal-case tracking-normal disabled:opacity-50",
    VARIANT[variant],
    SIZE[size],
    className,
  );
  if (props.href !== undefined) {
    const { href, external } = props as AsLink;
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
    ) : (
      <Link href={href} className={cls}>{children}</Link>
    );
  }
  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } = props as AsButton;
  void _v; void _s; void _c; void _ch;
  return <button type="button" {...rest} className={cls}>{children}</button>;
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUserData } from "@/lib/store";

const TABS = [
  { href: "/", label: "Turnaukset", icon: "🔎" },
  { href: "/seuratut", label: "Seuratut", icon: "★" },
  { href: "/joukkue", label: "Joukkue", icon: "👕" },
];

export function NavLinks({ variant }: { variant: "bottom" | "top" }) {
  const path = usePathname();
  const count = Object.keys(useUserData().follows).length;
  if (variant === "top") {
    return (
      <nav className="hidden gap-1 md:flex">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={`rounded-md px-3 py-1.5 text-sm ${path === t.href ? "bg-emerald-50 font-semibold text-emerald-800" : "text-slate-600 hover:bg-slate-100"}`}>
            {t.label}
            {t.href === "/seuratut" && count > 0 ? ` (${count})` : ""}
          </Link>
        ))}
      </nav>
    );
  }
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-3">
        {TABS.map((t) => {
          const active = path === t.href;
          return (
            <li key={t.href}>
              <Link href={t.href} className={`relative flex h-14 flex-col items-center justify-center text-xs ${active ? "font-semibold text-emerald-700" : "text-slate-500"}`}>
                <span className="text-lg leading-none">{t.icon}</span>
                {t.label}
                {t.href === "/seuratut" && count > 0 && (
                  <span className="absolute right-[30%] top-1.5 rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">{count}</span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

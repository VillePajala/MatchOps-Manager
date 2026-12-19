import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { NavLinks } from "@/components/BottomNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turnauskalenteri – jalkapalloturnaukset joukkueenjohtajille",
  description:
    "Kaikki Suomen jalkapalloturnaukset yhdessä paikassa: päivämäärät, ikäluokat, hinnat ja ilmoittautumislinkit.",
  appleWebApp: { capable: true, title: "Turnaukset" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#047857",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi">
      <body>
        <header className="border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-emerald-700">⚽ Turnauskalenteri</Link>
            <NavLinks variant="top" />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-40 pt-3 md:pb-10">{children}</main>
        <footer className="mx-auto hidden max-w-5xl px-4 pb-8 text-xs text-slate-500 md:block">
          Tiedot kootaan julkisista lähteistä ja tarkistetaan säännöllisesti. Varmista tiedot turnauksen omilta sivuilta ennen ilmoittautumista.
        </footer>
        <NavLinks variant="bottom" />
      </body>
    </html>
  );
}

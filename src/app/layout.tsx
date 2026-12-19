import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turnauskalenteri – jalkapalloturnaukset joukkueenjohtajille",
  description:
    "Kaikki Suomen jalkapalloturnaukset yhdessä paikassa: päivämäärät, ikäluokat, hinnat ja ilmoittautumislinkit.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-bold text-emerald-700">
              ⚽ Turnauskalenteri
            </Link>
            <span className="text-sm text-slate-500">Joukkueenjohtajille</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 py-8 text-xs text-slate-500">
          Tiedot kootaan julkisista lähteistä ja tarkistetaan säännöllisesti. Varmista aina tiedot
          turnauksen omilta sivuilta ennen ilmoittautumista.
        </footer>
      </body>
    </html>
  );
}

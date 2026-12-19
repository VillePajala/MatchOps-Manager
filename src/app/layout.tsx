import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { DM_Mono, DM_Sans } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turnauskalenteri – jalkapalloturnaukset joukkueenjohtajille",
  description:
    "Kaikki Suomen jalkapalloturnaukset yhdessä paikassa: päivämäärät, ikäluokat, hinnat ja ilmoittautumislinkit.",
  appleWebApp: { capable: true, title: "Turnaukset" },
};

const sans = DM_Sans({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-dm-sans" });
const mono = DM_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], display: "swap", variable: "--font-dm-mono" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2b2d42",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fi" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <header className="pt-[env(safe-area-inset-top)]">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-2">
            <Link href="/" className="flex h-11 items-center font-mono text-xs tracking-[0.14em] text-accent">TURNAUSKALENTERI</Link>
            <Link href="/muutokset" className="flex h-11 items-center text-sm text-line underline-offset-4 hover:underline">Muutokset</Link>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-3 md:pb-10">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-28 text-xs text-line md:pb-8">
          Tiedot kootaan julkisista lähteistä ja tarkistetaan säännöllisesti. Varmista tiedot turnauksen omilta sivuilta ennen ilmoittautumista.
          <br />
          Etäisyydet linnuntietä, paikkakuntien koordinaatit: <a href="https://www.geonames.org" className="underline">GeoNames</a> (CC BY 4.0).
        </footer>
      </body>
    </html>
  );
}

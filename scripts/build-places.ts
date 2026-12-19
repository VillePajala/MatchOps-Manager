/**
 * Builds src/lib/places.json (Finnish towns and their coordinates) from GeoNames dumps
 * (CC BY 4.0, https://www.geonames.org). Run rarely; the output is committed.
 *
 *   Download into <dir>: FI.zip and AX.zip from https://download.geonames.org/export/dump/,
 *   alternatenames/FI.zip → <dir>/alt/FI.txt, alternatenames/AX.zip → <dir>/altax/AX.txt.
 *   npx tsx scripts/build-places.ts <dir>
 *
 * Included: municipality seats (PPLC/PPLA/PPLA2/PPLA3) and other towns (PPL, not city districts) with ≥ 5000 inhabitants.
 * Names are the Finnish GeoNames name when one exists (Jakobstad → Pietarsaari).
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: npx tsx scripts/build-places.ts <geonames-dir>");

const SEATS = new Set(["PPLC", "PPLA", "PPLA2", "PPLA3"]);

function finnishNames(file: string): Map<string, string> {
  const best = new Map<string, { name: string; preferred: boolean }>();
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const [, id, lang, name, preferred, short, colloquial, historic] = line.split("\t");
    if (lang !== "fi" || !name || short === "1" || colloquial === "1" || historic === "1") continue;
    const prev = best.get(id);
    if (!prev || (preferred === "1" && !prev.preferred)) best.set(id, { name, preferred: preferred === "1" });
  }
  return new Map([...best].map(([id, v]) => [id, v.name]));
}

const places = new Map<string, { lat: number; lon: number; pop: number }>();
for (const [main, alt] of [["FI.txt", "alt/FI.txt"], ["AX.txt", "altax/AX.txt"]]) {
  const fi = finnishNames(path.join(dir, alt));
  for (const line of readFileSync(path.join(dir, main), "utf8").split("\n")) {
    const c = line.split("\t");
    if (c[6] !== "P") continue;
    const pop = Number(c[14]) || 0;
    if (!SEATS.has(c[7]) && (c[7] !== "PPL" || pop < 5000)) continue;
    const name = fi.get(c[0]) ?? c[1];
    const prev = places.get(name);
    if (!prev || pop > prev.pop) places.set(name, { lat: Number(c[4]), lon: Number(c[5]), pop });
  }
}

const out = Object.fromEntries(
  [...places]
    .sort(([a], [b]) => a.localeCompare(b, "fi"))
    .map(([name, p]) => [name, [Math.round(p.lat * 1000) / 1000, Math.round(p.lon * 1000) / 1000]]),
);
writeFileSync("src/lib/places.json", JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"') + "\n");
console.log(`✓ ${places.size} places → src/lib/places.json`);

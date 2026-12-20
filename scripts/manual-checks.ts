/**
 * Lists what the research runs could not verify: every club in data/research/clubs-<area>.json with a
 * `manual_check` note (an unreadable page or an unconfirmed tournament hint). Check these by hand now and then:
 * add what you find through a research batch, then clear the note.
 * Usage: npm run data:manual
 */
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const dir = "data/research";
let total = 0;
for (const f of readdirSync(dir).filter((n) => /^clubs-.+\.json$/.test(n)).sort()) {
  const { area, clubs } = JSON.parse(readFileSync(join(dir, f), "utf8")) as {
    area: string;
    clubs: { name: string; town: string | null; manual_check?: string | null }[];
  };
  const open = clubs.filter((c) => c.manual_check);
  if (!open.length) continue;
  console.log(`\n${area} (${open.length})`);
  for (const c of open) console.log(`- ${c.name}${c.town ? `, ${c.town}` : ""}: ${c.manual_check}`);
  total += open.length;
}
console.log(`\n${total} to check by hand`);

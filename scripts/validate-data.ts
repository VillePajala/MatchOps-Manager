import { loadAll } from "./load";

const { tournaments, errors } = loadAll();
const editions = tournaments.reduce((n, s) => n + s.editions.length, 0);
if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n` + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}
console.log(`✓ ${tournaments.length} tournaments, ${editions} editions valid`);

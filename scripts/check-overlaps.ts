// Lists car parts that run into each other and are not in scripts/car/contacts.json (see scripts/car/overlaps.ts).
// Run: npm run overlaps            what is new or deeper than listed
//      npm run overlaps -- --all     every pair, deepest first
//      npm run overlaps -- --accept  write the present state to contacts.json, after checking that each new pair is real contact
import { readFileSync, writeFileSync } from "node:fs";
import { body } from "./car/body";
import { trim } from "./car/body-trim";
import { cabin } from "./car/cabin";
import { drivetrainAndBrakes } from "./car/drivetrain-brakes";
import { electrical } from "./car/electrical";
import { engine } from "./car/engine";
import { fuelAndCooling } from "./car/fuel-cooling";
import { entries } from "./car/kit";
import { byPair, describe, overlaps, unlisted } from "./car/overlaps";
import { suspensionAndSteering } from "./car/suspension-steering";
import { wheels } from "./car/wheels";

const FILE = "scripts/car/contacts.json", contacts = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, number>;
engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin();
const found = overlaps(entries), fresh = unlisted(found, contacts);
for (const o of process.argv.includes("--all") ? found : fresh) console.log(describe(o));
console.log(`${found.length} overlaps, ${fresh.length} not listed or deeper than listed`);
if (process.argv.includes("--accept")) {
  const rows = [...byPair(found)].map(([pair, o]) => [pair, Number(o.depth.toFixed(2))] as const).sort(([a], [b]) => (a < b ? -1 : 1));
  writeFileSync(FILE, JSON.stringify(Object.fromEntries(rows), null, 2) + "\n");
  console.log(`wrote ${rows.length} pairs to ${FILE}`);
}

// Builds the SolidCraft designs into scripts/car/solidcraft/<name>.glb, which `npm run gen:standin` puts in the car.
// Needs solidcraft-cli 0.62 (https://github.com/tangency-labs/solidcraft/releases): set SOLIDCRAFT_CLI to its path.
// Run: npm run gen:solids [name ...]
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { accessories } from "./accessory-parts";
import { bodyParts } from "./body-parts";
import { chassis } from "./chassis-parts";
import { designs } from "./engine-parts";
import { interiorParts } from "./interior-parts";
import { runningGear } from "./running-gear-parts";
import { trimParts } from "./trim-parts";
import { wheelParts } from "./wheel-parts";

const cli = process.env.SOLIDCRAFT_CLI ?? "solidcraft-cli", asked = process.argv.slice(2), work = mkdtempSync(join(tmpdir(), "solids-"));
let failed = 0;
for (const [name, build] of Object.entries({ ...designs, ...accessories, ...chassis, ...bodyParts, ...trimParts, ...wheelParts, ...interiorParts, ...runningGear })) {
  if (asked.length && !asked.includes(name)) continue;
  const script = join(work, `${name}.json`), out = `scripts/car/solidcraft/${name}.glb`, d = build(), s = d.toScript();
  s.commands.push({ command: "file.export", params: { path: join(process.cwd(), out), chord: d.chord } });
  writeFileSync(script, JSON.stringify(s));
  try {
    execFileSync(cli, ["run", script, "--save", join(process.env.SOLIDS_KEEP ?? work, `${name}.sc`), "--quiet"], { stdio: ["ignore", "ignore", "pipe"] });
    console.log(`${name}: ${(statSync(out).size / 1024).toFixed(0)} KB`);
  } catch (e) {
    failed++;
    const text = String((e as { stderr?: Buffer }).stderr ?? e).trim(), step = Number(/step (\d+)/.exec(text)?.[1]);
    console.error(`${name}: ${text.slice(0, 400)}\n  ${JSON.stringify(s.commands[step - 1])?.slice(0, 260)}\n  ${JSON.stringify(s.commands[step])?.slice(0, 260)}`);
  }
}
rmSync(work, { recursive: true, force: true });
if (failed) process.exit(1);

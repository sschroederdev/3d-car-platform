// Three modules made from the data and the 3D model at build time, so the site downloads only what a page shows.
//   virtual:catalog     names, numbers and ids of every part, for the parts list, the 3D view and page titles (src/data.ts holds everything)
//   virtual:car-models  src/three/models.json without the notes only the scripts read
//   virtual:car-files   where each model's files are, small enough for the first page to start the download
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import type { Plugin } from "vite";
import { catalogOf } from "../src/lib/catalog";
import { loadVehicle } from "../src/lib/load";
import { cachedLightModel } from "./light-model";
import { readVehicleFiles } from "./read-vehicle";

const DATA = "data/1954-ford", MODELS = "src/three/models.json";
const CATALOG = "virtual:catalog", CAR_MODELS = "virtual:car-models", CAR_FILES = "virtual:car-files";

export function siteData(): Plugin {
  let building = false;
  return {
    name: "site-data",
    configResolved(c) { building = c.command === "build"; },
    resolveId(id) { return [CATALOG, CAR_MODELS, CAR_FILES].includes(id) ? `\0${id}` : undefined; },
    async load(id) {
      if (id === `\0${CATALOG}`) {
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(catalogOf(loadVehicle(readVehicleFiles(DATA)))))})`;
      }
      if (id !== `\0${CAR_MODELS}` && id !== `\0${CAR_FILES}`) return undefined;
      const models = JSON.parse(readFileSync(MODELS, "utf8")) as Record<string, { url: string; notModeled?: unknown }>;
      if (id === `\0${CAR_MODELS}`) {
        for (const m of Object.values(models)) delete m.notModeled;
        return `export default JSON.parse(${JSON.stringify(JSON.stringify(models))})`;
      }
      const files: string[] = [];
      for (const [name, m] of Object.entries(models)) {
        // The dev server and tests read the model file itself, so a freshly generated car shows up at once.
        if (!building) { files.push(`${JSON.stringify(name)}: { light: ${JSON.stringify(m.url)} }`); continue; }
        const bytes = readFileSync(`public${m.url}`);
        // Gzipped here because Cloudflare does not compress GLB files. The viewer unpacks them (src/three/file.ts).
        const emit = (kind: string, b: Uint8Array) => `import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: "asset", name: `${name}-${kind}.bin`, source: gzipSync(b, { level: 9 }) })}`;
        files.push(`${JSON.stringify(name)}: { light: ${emit("light", await cachedLightModel(bytes))}, full: ${emit("full", bytes)} }`);
      }
      return `export default { ${files.join(", ")} }`;
    },
  };
}

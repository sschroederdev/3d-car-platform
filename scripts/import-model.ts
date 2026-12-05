// Imports a third-party model (e.g. a Sketchfab download) into public/models with its attribution.
// Usage: npm run import:model -- <scene.glb|scene.gltf> --title "..." --author "..." --source https://... --license CC-BY-4.0
//          [--author-url https://...] [--ratio 0.5]
// Writes public/models/<slug of title>.glb, adds an entry to src/three/models.json and public/models/README.md,
// and prints the mesh node names so parts can be mapped (geometry_node).
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { externalUris, unsafeGltfUris } from "./glb-uris";
import { optimizeGlb } from "./optimize-glb";

// Only licenses that allow redistribution and commercial use (public/models/README.md).
export const LICENSES: Record<string, string> = {
  "CC-BY-4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC-BY-SA-4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC0-1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
};

export interface Attribution { title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string }

const https = (name: string, v: string) => {
  let u: URL;
  try { u = new URL(v); } catch { throw new Error(`--${name} is not a URL: ${v}`); }
  if (u.protocol !== "https:") throw new Error(`--${name} must be an https URL: ${v}`);
  return u.href;
};

export function parseImportArgs(argv: string[]) {
  const { values: v, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      title: { type: "string" }, author: { type: "string" }, "author-url": { type: "string" },
      source: { type: "string" }, license: { type: "string" }, ratio: { type: "string", default: "0.5" },
    },
  });
  const [input, ...extra] = positionals;
  if (!input || extra.length) throw new Error("give exactly one input file (.glb or .gltf)");
  if (!/\.(glb|gltf)$/i.test(input)) throw new Error(`${input}: only .glb or .gltf input is accepted`);
  for (const k of ["title", "author", "source", "license"] as const) if (!v[k]?.trim()) throw new Error(`--${k} is required`);
  const license = v.license!.trim();
  if (!(license in LICENSES)) throw new Error(`--license ${license} not allowed; use one of ${Object.keys(LICENSES).join(", ")}`);
  const ratio = Number(v.ratio);
  if (!(ratio > 0 && ratio <= 1)) throw new Error(`--ratio must be in (0, 1]: ${v.ratio}`);
  const title = v.title!.trim();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (!slug) throw new Error(`--title "${title}" gives an empty file name`);
  const attribution: Attribution = {
    title, author: v.author!.trim(), source: https("source", v.source!), license, licenseUrl: LICENSES[license],
    ...(v["author-url"] ? { authorUrl: https("author-url", v["author-url"]) } : {}),
  };
  return { input, ratio, slug, attribution };
}

export function readmeSection(slug: string, a: Attribution, ratio: number) {
  return `
## ${slug}.glb

- **Title:** [${a.title}](${a.source})
- **Author:** ${a.authorUrl ? `[${a.author}](${a.authorUrl})` : a.author}
- **Source:** ${a.source}
- **License:** [${a.license}](${a.licenseUrl})
- **Modifications:** imported with \`scripts/import-model.ts\` (dedup, weld, simplify to ${ratio}, meshopt), node names kept.
`;
}

export async function importModel(argv: string[], paths = { models: "src/three/models.json", readme: "public/models/README.md", outDir: "public/models" }) {
  const { input, ratio, slug, attribution } = parseImportArgs(argv);
  const bad = input.toLowerCase().endsWith(".glb") ? externalUris(readFileSync(input)) : unsafeGltfUris(input);
  if (bad.length) throw new Error(`${input}: refusing uris outside the file's own directory: ${bad.join(", ")}`);
  const models = JSON.parse(readFileSync(paths.models, "utf8")) as Record<string, unknown>;
  const out = join(paths.outDir, `${slug}.glb`);
  if (slug in models || existsSync(out)) throw new Error(`${slug} already exists; remove its models.json entry, README section and ${out} to re-import`);

  const doc = await optimizeGlb(input, out, ratio);
  const meshNodes = doc.getRoot().listNodes().filter((n) => n.getMesh());
  const nodes = meshNodes.map((n) => n.getName());
  // The viewer picks three.js meshes by name; an unnamed node or a multi-material mesh shows up under other names.
  const warnings = meshNodes
    .filter((n) => !n.getName() || n.getMesh()!.listPrimitives().length > 1)
    .map((n) => `node "${n.getName()}" ${n.getName() ? `has ${n.getMesh()!.listPrimitives().length} materials` : "has no name"}; fix in Blender for picking`);

  models[slug] = { label: attribution.title, url: `/models/${slug}.glb`, nodes, attribution };
  writeFileSync(paths.models, JSON.stringify(models, null, 2) + "\n");
  appendFileSync(paths.readme, readmeSection(slug, attribution, ratio));
  return { out, nodes, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const { out, nodes, warnings } = await importModel(process.argv.slice(2));
    console.log(`wrote ${out}, src/three/models.json, public/models/README.md\n\nmesh nodes (${nodes.length}):\n${nodes.join("\n")}`);
    for (const w of warnings) console.warn(`warning: ${w}`);
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}

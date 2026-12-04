// Merges hand-entered CSV rows into data/1954-ford/<parts|connections>/<system>.json by id.
// Usage: tsx scripts/import-csv.ts <parts|connections> <csv> <system>
// Adds and updates, never deletes. Writes nothing if any row is invalid.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { CONNECTION_KINDS, COLOR_NAMES, type Connection, type Part } from "../src/lib/types";

export const DATA_DIR = "data/1954-ford";
export type Kind = "parts" | "connections";

export const COLUMNS: Record<Kind, string[]> = {
  parts: ["id", "name", "system_id", "type", "ford_numbers", "basic_number", "location", "pins", "notes", "geometry_node", "source_ref", "confidence"],
  connections: ["id", "kind", "from", "to", "group_id", "base_color", "tracer_color", "gauge", "source_ref", "confidence"],
};
const ARRAYS = new Set(["ford_numbers", "pins"]);
const REQUIRED: Record<Kind, string[]> = {
  parts: ["id", "name", "source_ref", "confidence"],
  connections: ["id", "kind", "from", "to", "source_ref", "confidence"],
};
const CONFIDENCE = new Set(["factory", "verified", "unverified"]);
const ID = /^[^\s:;]+$/;
const ENDPOINT = /^[^\s:;]+(:[^\s:;]+)?$/;

/** RFC 4180: quoted fields may hold commas, newlines and "" escapes. Blank rows are dropped. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; // Excel BOM
  const endField = () => { row.push(field); field = ""; };
  const endRow = () => { endField(); if (row.some((c) => c !== "")) rows.push(row); row = []; };
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"' && field === "") {
      const start = i++;
      for (;;) {
        if (i >= text.length) throw new Error(`unterminated quote starting at character ${start}`);
        if (text[i] === '"') {
          if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
          i++;
          break;
        }
        field += text[i++];
      }
      if (i < text.length && !",\r\n".includes(text[i])) throw new Error(`unexpected character after closing quote at character ${i}`);
    } else if (ch === ",") { endField(); i++; }
    else if (ch === "\r" || ch === "\n") { endRow(); i += ch === "\r" && text[i + 1] === "\n" ? 2 : 1; }
    else { field += ch; i++; }
  }
  if (field !== "" || row.length) endRow();
  return rows;
}

type Row = Part | Connection;

/** Turns one CSV record into a Part or Connection. Returns errors instead of throwing. */
export function validateRow(kind: Kind, rec: Record<string, string>, system: string): { value?: Row; errors: string[] } {
  const errors: string[] = [];
  const v = (k: string) => (rec[k] ?? "").trim();
  for (const k of REQUIRED[kind]) if (!v(k)) errors.push(`${k} is required`);
  if (v("id") && !ID.test(v("id"))) errors.push(`id "${v("id")}" must not contain spaces, ":" or ";"`);
  if (v("confidence") && !CONFIDENCE.has(v("confidence"))) errors.push(`confidence "${v("confidence")}" must be one of ${[...CONFIDENCE].join(", ")}`);

  const out: Record<string, unknown> = {};
  for (const k of COLUMNS[kind]) {
    if (ARRAYS.has(k)) {
      const items = v(k).split(";").map((s) => s.trim()).filter(Boolean);
      if (items.length || k === "ford_numbers") out[k] = items;
    } else if (v(k)) out[k] = v(k);
  }

  if (kind === "parts") {
    if (out.system_id === undefined) out.system_id = system;
    else if (out.system_id !== system) errors.push(`system_id "${out.system_id}" does not match target system "${system}"`);
    // Keep system_id right after name, as in the hand-written files.
    const { id, name, system_id, ...rest } = out;
    return { value: errors.length ? undefined : ({ id, name, system_id, ...rest } as unknown as Part), errors };
  }

  const k = v("kind");
  if (k && !(CONNECTION_KINDS as readonly string[]).includes(k)) errors.push(`kind "${k}" must be one of ${CONNECTION_KINDS.join(", ")}`);
  for (const end of ["from", "to"]) if (v(end) && !ENDPOINT.test(v(end))) errors.push(`${end} "${v(end)}" must be "partId" or "partId:pin"`);
  for (const c of ["base_color", "tracer_color"]) if (v(c) && !(v(c) in COLOR_NAMES)) errors.push(`${c} "${v(c)}" must be one of ${Object.keys(COLOR_NAMES).join(", ")}`);
  if (v("gauge")) {
    const g = Number(v("gauge"));
    if (!/^\d+(\.\d+)?$/.test(v("gauge")) || g <= 0) errors.push(`gauge "${v("gauge")}" must be a positive number`);
    else out.gauge = g;
  }
  if (k && k !== "wire") for (const w of ["base_color", "tracer_color", "gauge"]) if (v(w)) errors.push(`${w} is only allowed on kind "wire"`);
  return { value: errors.length ? undefined : (out as unknown as Connection), errors };
}

/** Validates every record. Rows are numbered as in a spreadsheet: header is row 1. */
export function parseRows(kind: Kind, text: string, system: string): { rows: Row[]; errors: string[] } {
  let table: string[][];
  try { table = parseCsv(text); } catch (e) { return { rows: [], errors: [(e as Error).message] }; }
  const [header = [], ...records] = table;
  const cols = header.map((h) => h.trim());
  const errors: string[] = [];
  for (const c of COLUMNS[kind]) if (!cols.includes(c)) errors.push(`header: missing column "${c}"`);
  for (const c of cols) if (!COLUMNS[kind].includes(c)) errors.push(`header: unknown column "${c}"`);
  if (errors.length) return { rows: [], errors };

  const rows: Row[] = [];
  const seen = new Set<string>();
  records.forEach((cells, i) => {
    const n = i + 2;
    if (cells.length !== cols.length) errors.push(`row ${n}: ${cells.length} cells, header has ${cols.length}`);
    const r = validateRow(kind, Object.fromEntries(cols.map((c, j) => [c, cells[j] ?? ""])), system);
    errors.push(...r.errors.map((e) => `row ${n}: ${e}`));
    const id = (cells[cols.indexOf("id")] ?? "").trim();
    if (id && seen.has(id)) errors.push(`row ${n}: duplicate id "${id}"`);
    seen.add(id);
    if (r.value) rows.push(r.value);
  });
  return { rows, errors };
}

/** Update by id, add new, keep the rest. Sorted by id with numeric runs (w2 before w10). */
export function merge<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const byId = new Map(existing.map((r) => [r.id, r]));
  for (const r of incoming) byId.set(r.id, r);
  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

/** One record per line, same style as the hand-written data files. */
export function toJson(rows: object[]): string {
  const val = (x: unknown) => (Array.isArray(x) ? `[${x.map((y) => JSON.stringify(y)).join(", ")}]` : JSON.stringify(x));
  const line = (r: object) => `{ ${Object.entries(r).map(([k, x]) => `${JSON.stringify(k)}: ${val(x)}`).join(", ")} }`;
  return rows.length ? `[\n  ${rows.map(line).join(",\n  ")}\n]\n` : "[]\n";
}

function main() {
  const [kind, csvPath, system] = process.argv.slice(2);
  if ((kind !== "parts" && kind !== "connections") || !csvPath || !system) {
    console.error("usage: tsx scripts/import-csv.ts <parts|connections> <csv> <system>");
    process.exit(2);
  }
  const systems: { id: string }[] = JSON.parse(readFileSync(`${DATA_DIR}/systems.json`, "utf8"));
  if (!systems.some((s) => s.id === system)) {
    console.error(`unknown system "${system}"; known: ${systems.map((s) => s.id).join(", ")}`);
    process.exit(1);
  }
  const { rows, errors } = parseRows(kind, readFileSync(csvPath, "utf8"), system);
  if (errors.length) {
    console.error(`${csvPath}: ${errors.length} error(s), nothing written\n${errors.join("\n")}`);
    process.exit(1);
  }
  const out = `${DATA_DIR}/${kind}/${system}.json`;
  const existing: Row[] = existsSync(out) ? JSON.parse(readFileSync(out, "utf8")) : [];
  const ids = new Set(existing.map((r) => r.id));
  const added = rows.filter((r) => !ids.has(r.id)).length;
  writeFileSync(out, toJson(merge(existing, rows)));
  console.log(`${out}: ${added} added, ${rows.length - added} updated. Run npm run validate next.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();

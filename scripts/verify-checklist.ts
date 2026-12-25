// Builds docs/VERIFY-CHECKLIST.md: every `unverified` value in the data, grouped by the page it was read from,
// so an owner can work through each source in page order and tick what matches. Values a model has already compared with
// the scan (data/<vehicle>/scan-checks.json) are listed after the ones that still need a person.
// Usage: tsx scripts/verify-checklist.ts data/1954-ford docs/VERIFY-CHECKLIST.md
import { writeFileSync } from "node:fs";
import { loadVehicle, type VehicleFiles } from "../src/lib/load";
import { readVehicleFiles } from "./read-vehicle";
import { checkLookup, readScanChecks, type ScanCheck, type ScanCheckRun } from "./scan-checks";

export interface CheckItem {
  /** What to check, e.g. "Water pump: impeller clearance". */
  label: string;
  /** The value as entered; empty for a part number or grouping check. */
  value: string;
  /** Where the value is used, e.g. "part engine_oil_pump_239". */
  where: string;
  source_ref: string;
  /** Notes and other text entered with the value, so a check of the page covers them too. */
  detail?: string;
}

/** An item with its source page and, if a model has compared it with the scan, the result. */
interface Row {
  item: CheckItem;
  b: ReturnType<typeof bucketOf>;
  check?: ScanCheck;
}

type Bucket = "ford" | "toboldt" | "ama" | "vendor" | "other";

const FORD = /Ford 7098-54 p\.(\d+)(?: \(scan PDF p\.(\d+)\))?/g;
const TOBOLDT = /Toboldt, Fix Your Ford \(1962\) p\.(\d+)/g;
const AMA = /AMA-1-25\.pdf#page=(\d+)/g;
const LINK = /https?:\/\/[^\s]+/g;

/** Every unverified value, part number, assembly and connection in the vehicle. */
export function collectItems(files: VehicleFiles): CheckItem[] {
  const v = loadVehicle(files);
  const out: CheckItem[] = [];
  for (const p of v.parts) {
    if (p.confidence === "unverified") {
      const nums = p.ford_numbers.join(", ");
      out.push({ label: p.name, value: nums ? `part number ${nums}` : "no Ford number; check the part's notes", where: `part ${p.id}`, source_ref: p.source_ref, detail: [p.basic_number, p.location, p.notes].filter(Boolean).join(" | ") });
    }
    for (const s of p.specs ?? [])
      if (s.confidence === "unverified") out.push({ label: `${p.name}: ${s.label}`, value: s.value, where: `part ${p.id}`, source_ref: s.source_ref, detail: s.notes });
  }
  for (const w of v.walkthroughs)
    for (const s of w.specs)
      if (s.confidence === "unverified") out.push({ label: s.label, value: s.value, where: `walkthrough ${w.id}`, source_ref: s.source_ref, detail: s.notes });
  for (const a of v.assemblies) {
    if (a.confidence === "unverified") out.push({ label: `Assembly: ${a.name}`, value: `${a.part_ids.length} parts grouped`, where: `assembly ${a.id}`, source_ref: a.source_ref, detail: a.part_ids.join(" ") });
    for (const q of a.quantities ?? [])
      if (q.confidence === "unverified") out.push({ label: `${a.name}: quantity of ${q.part_id}`, value: String(q.qty), where: `assembly ${a.id}`, source_ref: q.source_ref });
  }
  for (const c of v.connections)
    if ((c as { confidence?: string }).confidence === "unverified") out.push({ label: `${c.kind.replace("_", " ")} from ${c.from} to ${c.to}`, value: "routing", where: `connection ${c.id}`, source_ref: c.source_ref });
  return out;
}

const pages = (re: RegExp, s: string) => [...s.matchAll(re)].map((m) => ({ page: Number(m[1]), scan: m[2] ? Number(m[2]) : undefined }));

/**
 * The source to check an item against, in order of weight: Ford's shop manual supplement, Ford's AMA sheet,
 * Fix Your Ford, then vendors. A part number with any vendor link came from that vendor, so it goes to the vendor list.
 */
export function bucketOf(item: CheckItem): { bucket: Bucket; page?: number; scan?: number } {
  const ref = item.source_ref;
  const isNumber = item.where.startsWith("part ") && item.value.startsWith("part number");
  const vendor = (ref.match(LINK) ?? []).some((u) => !u.includes("over-drive-magazine.com"));
  if (isNumber && vendor) return { bucket: "vendor" };
  const f = pages(FORD, ref);
  if (f.length) return { bucket: "ford", ...f[0] };
  const a = pages(AMA, ref);
  if (a.length) return { bucket: "ama", page: a[0].page };
  const t = pages(TOBOLDT, ref);
  if (t.length) return { bucket: "toboldt", page: t[0].page };
  return { bucket: vendor ? "vendor" : "other" };
}

/** Other pages the same source_ref cites, so the reader knows where else to look. */
function alsoCited(item: CheckItem, b: ReturnType<typeof bucketOf>): string {
  const ref = item.source_ref;
  const parts: string[] = [];
  const ford = [...new Set(pages(FORD, ref).map((p) => p.page))].filter((p) => !(b.bucket === "ford" && p === b.page));
  if (ford.length) parts.push(`7098-54 p.${ford.join(", p.")}`);
  const ama = [...new Set(pages(AMA, ref).map((p) => p.page))].filter((p) => !(b.bucket === "ama" && p === b.page));
  if (ama.length) parts.push(`AMA sheet p.${ama.join(", p.")}`);
  const tob = [...new Set(pages(TOBOLDT, ref).map((p) => p.page))].filter((p) => !(b.bucket === "toboldt" && p === b.page));
  if (tob.length) parts.push(`Fix Your Ford p.${tob.join(", p.")}`);
  return parts.length ? ` Also cited: ${parts.join("; ")}.` : "";
}

const SCAN_SAYS = { corrected: "corrected this", unclear: "is unclear", not_stated: "does not state this" };

const md = (s: string) => s.replace(/([\\*_`[\]<>|])/g, "\\$1").replace(/\s+/g, " ").trim();
const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");

function line({ item, b, check }: Row): string {
  const value = item.value ? `: ${md(item.value).replace(/\.$/, "")}` : "";
  const from = b.bucket === "vendor" ? ` From ${[...new Set((item.source_ref.match(LINK) ?? []).map(host))].join(", ")}.` : "";
  const other = b.bucket === "other" ? ` Source: ${md(item.source_ref)}` : "";
  const note = check?.note ? `: ${md(check.note)}` : "";
  const scan = check && check.result !== "agrees" ? ` _Scan ${SCAN_SAYS[check.result]}${note}._` : "";
  return `- [ ] **${md(item.label)}**${value}. (${item.where})${alsoCited(item, b)}${from}${other}${scan}`;
}

/** Same label and value under the same page is listed once, with every place it is used. */
function dedupe(rows: Row[]) {
  const seen = new Map<string, Row>();
  for (const r of rows) {
    const key = `${r.item.label}\u0000${r.item.value}`;
    const prev = seen.get(key);
    if (prev) {
      if (!prev.item.where.split(", ").includes(r.item.where)) prev.item = { ...prev.item, where: `${prev.item.where}, ${r.item.where}` };
    } else seen.set(key, { ...r, item: { ...r.item } });
  }
  return [...seen.values()];
}

const SECTIONS: { bucket: Bucket; title: string; intro: string; heading: (page?: number, scan?: number) => string }[] = [
  {
    bucket: "ford",
    title: "Ford 7098-54 shop manual supplement",
    intro: "Ford's own pages; check these first. Scan: research/sources/ (page index in research/sources/README.md). Book page, with the scan PDF page beside it.",
    heading: (p, s) => `p.${p}${s ? ` (scan PDF p.${s})` : ""}`,
  },
  {
    bucket: "ama",
    title: "Ford 1954 AMA specification sheet",
    intro: "Cited from the scanned PDF at over-drive-magazine.com. Read by a model, not yet by eye. PDF page numbers.",
    heading: (p) => `PDF p.${p}`,
  },
  {
    bucket: "toboldt",
    title: "Fix Your Ford (Toboldt, 1962)",
    intro: "Only where no Ford page gives the value. The scan is in the project files, not this repo; research/fix-your-ford-1962.md maps PDF pages to book pages.",
    heading: (p) => `p.${p}`,
  },
  {
    bucket: "vendor",
    title: "From vendors or forums only",
    intro: "Part numbers and values from reproduction vendors or forum posts. Check against the Ford parts book (FD 9462/9463) or a number on the old part.",
    heading: () => "",
  },
  {
    bucket: "other",
    title: "No document cited",
    intro: "Inferred or grouped by hand; the source_ref says how.",
    heading: () => "",
  },
];

/** One section per source, one heading per page, items in id order. `depth` is the heading level of the source. */
function listBySource(rows: Row[], depth: number): string[] {
  const out: string[] = [];
  for (const s of SECTIONS) {
    const list = dedupe(rows.filter((r) => r.b.bucket === s.bucket));
    if (!list.length) continue;
    out.push(`${"#".repeat(depth)} ${s.title}`, "", s.intro, "");
    const byPage = new Map<string, Row[]>();
    for (const r of list) {
      const h = s.heading(r.b.page, r.b.scan);
      byPage.set(h, [...(byPage.get(h) ?? []), r]);
    }
    const keys = [...byPage.keys()].sort((a, b) => (Number(a.match(/\d+/)?.[0]) || 0) - (Number(b.match(/\d+/)?.[0]) || 0));
    for (const k of keys) {
      if (k) out.push(`${"#".repeat(depth + 1)} ${k}`, "");
      const items = byPage.get(k)!.sort((a, b) => a.item.where.localeCompare(b.item.where));
      out.push(...items.map(line), "");
    }
  }
  return out;
}

export function buildChecklist(files: VehicleFiles, runs: ScanCheckRun[] = []): string {
  const check = checkLookup(runs);
  const rows: Row[] = collectItems(files).map((item) => ({ item, b: bucketOf(item), check: check(item) }));
  // Some refs give the book page without the scan page; borrow it from another ref to the same page.
  const scanOf = new Map<number, number>();
  for (const r of rows) for (const p of pages(FORD, r.item.source_ref)) if (p.scan && !scanOf.has(p.page)) scanOf.set(p.page, p.scan);
  for (const r of rows) if (r.b.bucket === "ford" && r.b.page !== undefined) r.b.scan ??= scanOf.get(r.b.page);
  const settled = (r: Row) => r.check?.result === "agrees" || r.check?.result === "corrected";
  const open = rows.filter((r) => !settled(r));
  const done = rows.filter(settled);
  const count = (list: Row[], bucket: Bucket) => dedupe(list.filter((r) => r.b.bucket === bucket)).length;
  return [
    "# Values to verify",
    "",
    "Generated by `npm run checklist` from `data/1954-ford/`; do not edit by hand. Every value marked `unverified` is listed under the page it was read from. Tick it when the page agrees, or note the page's reading and fix the data. Then set `confidence` as docs/DATA-ENTRY.md section 3 says: `factory` once a Ford page has been checked by eye, `verified` once it has been checked on the car. Open conflicts between sources are listed in research/README.md.",
    "",
    "A model has compared some of these with the scanned page (`scan-checks.json` in the data folder). That is a second reading, not a person's check, so they stay `unverified`; they are listed last.",
    "",
    "| Source | Still open | Model read the page and it matches |",
    "| --- | --- | --- |",
    ...SECTIONS.map((s) => `| ${s.title} | ${count(open, s.bucket)} | ${count(done, s.bucket)} |`),
    "",
    ...(open.length ? ["## Still open", "", ...listBySource(open, 3)] : []),
    ...(done.length ? ["## Model read the page and it matches", "", ...listBySource(done, 3)] : []),
  ].join("\n");
}

if (process.argv[1]?.endsWith("verify-checklist.ts")) {
  const [dir, outPath] = process.argv.slice(2);
  writeFileSync(outPath, buildChecklist(readVehicleFiles(dir), readScanChecks(dir)));
  console.log(`wrote ${outPath}`);
}

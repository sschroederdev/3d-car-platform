// Pure checks used by validate-data.ts, kept separate so vitest can run them.

import { parsePartNumber } from "../src/lib/partNumber";

// The diagram is inlined with innerHTML, so it must not carry script, event handlers or javascript: links.
export const UNSAFE_SVG = /<script|\son[a-z]+\s*=|javascript:|<foreignObject/i;

// System ids become file names (data/<vehicle>/parts/<id>.json), so keep them path-safe.
export const SYSTEM_ID = /^[a-z0-9_-]+$/;

const CONFIDENCE = new Set(["factory", "verified", "unverified"]);

export function recordErrors(x: { id: string; source_ref?: unknown; confidence?: unknown }, needsConfidence: boolean): string[] {
  const errors: string[] = [];
  if (typeof x.source_ref !== "string" || !x.source_ref.trim()) errors.push(`${x.id}: empty source_ref`);
  if (typeof x.source_ref === "string" && /PLACEHOLDER/i.test(x.source_ref)) errors.push(`${x.id}: placeholder source_ref`);
  if (needsConfidence && !CONFIDENCE.has(x.confidence as string)) errors.push(`${x.id}: invalid confidence "${String(x.confidence)}"`);
  return errors;
}

// Vendor-suffixed numbers (-K, -R, -RK, -KT) are vendor SKUs and go in notes. Unparseable numbers are only warned,
// since a real Ford number can use a form research/parts-numbers-sources.md does not cover yet.
export function fordNumberIssues(id: string, numbers: string[]): { errors: string[]; warnings: string[] } {
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const n of numbers) {
    const p = parsePartNumber(n);
    if (!p) warnings.push(`${id}: ford number ${n} not in a researched form`);
    else if (p.vendorSuffix) errors.push(`${id}: ford number ${n} has vendor suffix -${p.vendorSuffix}; move it to notes`);
  }
  return { errors, warnings };
}

const DIFFICULTY = new Set(["easy", "moderate", "involved"]);
const STATUS = new Set(["draft", "published"]);
// Repo rule: no em dashes in docs or UI copy, and walkthrough text is UI copy.
const EM_DASH = /—/;

/** Every string anywhere inside a value, for copy checks. */
const strings = (x: unknown): string[] =>
  typeof x === "string" ? [x] : Array.isArray(x) ? x.flatMap(strings) : x && typeof x === "object" ? Object.values(x).flatMap(strings) : [];

interface WalkthroughLike {
  id: string;
  system_id?: unknown;
  difficulty?: unknown;
  status?: unknown;
  source_ref?: unknown;
  specs?: { label?: string; source_ref?: unknown; confidence?: unknown }[];
  steps?: { title?: string; part_ids?: string[]; spec_refs?: number[]; removes?: string[]; refits?: string[] }[];
}

type QuantityLike = { part_id?: unknown; qty?: unknown; source_ref?: unknown; confidence?: unknown };
type AssemblyLike = { id: string; system_id?: unknown; parent_id?: unknown; part_ids?: unknown; quantities?: unknown; source_ref?: unknown; confidence?: unknown };
type SpecLike = { label?: unknown; value?: unknown; source_ref?: unknown; confidence?: unknown };

/** Checks a part's own specs: each needs a label, a value, a source and a confidence, and no label twice with the same value. Also no em dashes anywhere in the part. */
export function partErrors(p: { id: string; specs?: unknown }): string[] {
  const errors: string[] = [];
  if (p.specs !== undefined && !Array.isArray(p.specs)) return [`${p.id}: specs must be a list`];
  const seen = new Set<string>();
  ((p.specs ?? []) as SpecLike[]).forEach((s, i) => {
    const id = `${p.id} spec ${i} (${typeof s.label === "string" ? s.label : "?"})`;
    if (typeof s.label !== "string" || !s.label.trim()) errors.push(`${id}: empty label`);
    if (typeof s.value !== "string" || !s.value.trim()) errors.push(`${id}: empty value`);
    errors.push(...recordErrors({ id, ...s }, true));
    const key = `${String(s.label)}\u0000${String(s.value)}`;
    if (seen.has(key)) errors.push(`${id}: duplicate spec`);
    seen.add(key);
  });
  if (strings(p).some((t) => EM_DASH.test(t))) errors.push(`${p.id}: em dash in text`);
  return errors;
}

/** Checks the assembly tree: known systems and parts, parents that exist and never loop, and each part in at most one assembly. */
export function assemblyErrors(list: AssemblyLike[], systems: Set<string>, parts: Set<string>): string[] {
  const errors: string[] = [], byId = new Map(list.map((a) => [a.id, a])), owner = new Map<string, string>();
  for (const a of list) {
    errors.push(...recordErrors(a, true));
    if (!systems.has(a.system_id as string)) errors.push(`${a.id}: unknown system ${String(a.system_id)}`);
    if (a.parent_id !== undefined && !byId.has(a.parent_id as string)) errors.push(`${a.id}: unknown parent ${String(a.parent_id)}`);
    const seen = new Set([a.id]);
    for (let p = byId.get(a.parent_id as string); p; p = byId.get(p.parent_id as string)) {
      if (seen.has(p.id)) { errors.push(`${a.id}: parent loop through ${p.id}`); break; }
      seen.add(p.id);
    }
    if (!Array.isArray(a.part_ids)) { errors.push(`${a.id}: part_ids must be a list`); continue; }
    for (const id of a.part_ids as string[]) {
      if (!parts.has(id)) errors.push(`${a.id}: unknown part ${id}`);
      else if (owner.has(id)) errors.push(`${id}: in both ${owner.get(id)} and ${a.id}`);
      else owner.set(id, a.id);
    }
    if (a.quantities === undefined) continue;
    if (!Array.isArray(a.quantities)) { errors.push(`${a.id}: quantities must be a list`); continue; }
    const counted = new Set<string>();
    for (const q of a.quantities as QuantityLike[]) {
      const pid = String(q.part_id);
      errors.push(...recordErrors({ id: `${a.id} quantity ${pid}`, ...q }, true));
      if (!(a.part_ids as string[]).includes(pid)) errors.push(`${a.id}: quantity for ${pid}, which is not in its part_ids`);
      if (!Number.isInteger(q.qty) || (q.qty as number) < 1) errors.push(`${a.id}: quantity for ${pid} must be a whole number of at least 1`);
      if (counted.has(pid)) errors.push(`${a.id}: two quantities for ${pid}`);
      counted.add(pid);
    }
  }
  return errors;
}

/** Checks one walkthrough against the vehicle's systems and parts. */
export function walkthroughErrors(w: WalkthroughLike, systems: Set<string>, parts: Set<string>): string[] {
  const errors = recordErrors(w, false);
  const specs = w.specs ?? [];
  const steps = w.steps ?? [];
  if (!systems.has(w.system_id as string)) errors.push(`${w.id}: unknown system ${String(w.system_id)}`);
  if (!DIFFICULTY.has(w.difficulty as string)) errors.push(`${w.id}: invalid difficulty "${String(w.difficulty)}"`);
  if (!STATUS.has(w.status as string)) errors.push(`${w.id}: invalid status "${String(w.status)}"`);
  if (!steps.length) errors.push(`${w.id}: no steps`);
  specs.forEach((s, i) => errors.push(...recordErrors({ id: `${w.id} spec ${i} (${s.label ?? "?"})`, ...s }, true)));
  steps.forEach((s, i) => {
    for (const p of s.part_ids ?? []) if (!parts.has(p)) errors.push(`${w.id} step ${i + 1}: unknown part ${p}`);
    for (const r of s.spec_refs ?? []) if (!Number.isInteger(r) || r < 0 || r >= specs.length) errors.push(`${w.id} step ${i + 1}: spec_ref ${r} out of range`);
    // What comes off or goes back on must be a part the step names, so the text and the 3D view agree.
    for (const key of ["removes", "refits"] as const) for (const p of s[key] ?? []) if (!s.part_ids?.includes(p)) errors.push(`${w.id} step ${i + 1}: ${key} ${p} is not in part_ids`);
  });
  if (strings(w).some((t) => EM_DASH.test(t))) errors.push(`${w.id}: em dash in text`);
  return errors;
}

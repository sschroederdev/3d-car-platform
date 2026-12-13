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
  steps?: { title?: string; part_ids?: string[]; spec_refs?: number[] }[];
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
  });
  if (strings(w).some((t) => EM_DASH.test(t))) errors.push(`${w.id}: em dash in text`);
  return errors;
}

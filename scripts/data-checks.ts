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

// Pure checks used by validate-data.ts, kept separate so vitest can run them.

// The diagram is inlined with innerHTML, so it must not carry script, event handlers or javascript: links.
export const UNSAFE_SVG = /<script|\son[a-z]+\s*=|javascript:|<foreignObject/i;

// System ids become file names (data/<vehicle>/parts/<id>.json), so keep them path-safe.
export const SYSTEM_ID = /^[a-z0-9_-]+$/;

const CONFIDENCE = new Set(["factory", "verified", "unverified"]);

export function recordErrors(x: { id: string; source_ref?: unknown; confidence?: unknown }, needsConfidence: boolean): string[] {
  const errors: string[] = [];
  if (typeof x.source_ref !== "string" || !x.source_ref.trim()) errors.push(`${x.id}: empty source_ref`);
  if (needsConfidence && !CONFIDENCE.has(x.confidence as string)) errors.push(`${x.id}: invalid confidence "${String(x.confidence)}"`);
  return errors;
}

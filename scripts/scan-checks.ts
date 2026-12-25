// data/<vehicle>/scan-checks.json: what a model found when it compared `unverified` values with the scanned pages.
// It is a record beside the data, never a confidence value: `factory` and `verified` stay a person's call (docs/DATA-ENTRY.md section 3).
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { CheckItem } from "./verify-checklist";

/**
 * agrees: the page says what the data says. corrected: it did not, and the data now follows the page.
 * unclear: the print is too blurred to settle. not_stated: the cited page does not give this.
 */
export const RESULTS = ["agrees", "corrected", "unclear", "not_stated"] as const;

export interface ScanCheck {
  where: string;
  label: string;
  result: (typeof RESULTS)[number];
  /** Fingerprint of the item as it was checked; the check lapses when the data changes. */
  of: string;
  note?: string;
}

export interface ScanCheckRun {
  date: string;
  read_by: string;
  checks: ScanCheck[];
}

/** Short hash of everything the check covered: value, notes, source and grouping. */
export const fingerprint = (i: CheckItem) =>
  createHash("sha256").update(JSON.stringify([i.value, i.detail ?? "", i.source_ref])).digest("hex").slice(0, 10);

const key = (i: { where: string; label: string }) => `${i.where}\u0000${i.label}`;

export function readScanChecks(dir: string): ScanCheckRun[] {
  const path = join(dir, "scan-checks.json");
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as ScanCheckRun[]) : [];
}

/** Looks up the check that still holds for an item. A later run replaces an earlier one. */
export function checkLookup(runs: ScanCheckRun[]): (item: CheckItem) => ScanCheck | undefined {
  const byKey = new Map(runs.flatMap((r) => r.checks).map((c) => [key(c), c]));
  return (item) => {
    const c = byKey.get(key(item));
    return c && c.of === fingerprint(item) ? c : undefined;
  };
}

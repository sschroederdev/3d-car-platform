// Parts read from the manuals before anyone has measured them get a reason instead of a shape,
// so the 3D coverage check still names every part. A part listed by hand in scripts/car/ keeps its own reason.
import type { Part } from "../../src/lib/types";
import { notModeled } from "./kit";

/** Optional equipment this car does not have, by part id prefix. */
const notFitted: [string, string][] = [
  // Stefan confirmed manual brakes (2026-12-17). The booster is on shop manual supplement p. 101.
  ["brake_booster", "Only with power brakes. This car has manual brakes."],
];

export function explainUnmodeled(parts: Pick<Part, "id" | "type" | "geometry_node">[]): void {
  for (const p of parts) {
    if (p.geometry_node || notModeled[p.id]) continue;
    const option = notFitted.find(([prefix]) => p.id.startsWith(prefix));
    if (option) { notModeled[p.id] = option[1]; continue; }
    notModeled[p.id] = p.type === "fastener"
      ? "A fastener. It gets a shape once its size is read from the parts book or measured."
      : "Listed from the shop manual or the parts tables, with no published size yet.";
  }
}

import { describe, expect, it } from "vitest";
import { explodeOffsets, partForNode } from "./logic";
import type { Part } from "../lib/types";

describe("explodeOffsets", () => {
  it("pushes nodes away from the shared center with length = factor", () => {
    const o = explodeOffsets({ a: [1, 0, 0], b: [-1, 0, 0] }, 2);
    expect(o.a).toEqual([2, 0, 0]);
    expect(o.b).toEqual([-2, 0, 0]);
  });
  it("sends a node on the center out along +Z", () => {
    const o = explodeOffsets({ a: [1, 0, 0], b: [-1, 0, 0], c: [0, 0, 0] }, 1);
    expect(o.c).toEqual([0, 0, 1]);
  });
});

describe("partForNode", () => {
  const p = (id: string, geometry_node?: string): Part =>
    ({ id, name: id, system_id: "brakes", ford_numbers: [], source_ref: "x", confidence: "unverified", geometry_node });
  it("prefers geometry_node, falls back to id, else undefined", () => {
    const parts = [p("brake_front_drum"), p("other", "brake_front_drum"), p("hose")];
    expect(partForNode("brake_front_drum", parts)?.id).toBe("other");
    expect(partForNode("hose", parts)?.id).toBe("hose");
    expect(partForNode("missing", parts)).toBeUndefined();
  });
});

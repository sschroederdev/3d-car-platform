import { describe, expect, it } from "vitest";
import { explodeOffsets, groupBySystem, modelForNode, partForNode } from "./logic";
import models from "./models.json";
import { vehicle } from "../data";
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

describe("partForNode instance suffix", () => {
  it("maps an __rh twin to the same part", () => {
    const parts = [{ id: "brake_front_drum", name: "d", system_id: "brakes", ford_numbers: [], source_ref: "x", confidence: "unverified" } as Part];
    expect(partForNode("brake_front_drum__rh", parts)?.id).toBe("brake_front_drum");
  });
});

describe("modelForNode", () => {
  it("returns the first model holding the node", () => {
    const m = { car: { nodes: ["a", "b"] }, brake: { nodes: ["b", "c"] } };
    expect(modelForNode("b", m)).toBe("car");
    expect(modelForNode("c", m)).toBe("brake");
    expect(modelForNode("z", m)).toBeUndefined();
  });
  it("finds every geometry_node in the generated models", () => {
    for (const p of vehicle.parts.filter((p) => p.geometry_node)) expect(modelForNode(p.geometry_node!, models), p.id).toBeDefined();
  });
});

describe("groupBySystem", () => {
  it("uses the nearest sys_ ancestor, else other", () => {
    expect(groupBySystem([
      { name: "a", ancestors: ["sys_brakes", "Scene"] },
      { name: "b", ancestors: ["rig", "sys_engine"] },
      { name: "c", ancestors: ["Scene"] },
      { name: "d", ancestors: ["sys_brakes"] },
    ])).toEqual({ brakes: ["a", "d"], engine: ["b"], other: ["c"] });
  });
});

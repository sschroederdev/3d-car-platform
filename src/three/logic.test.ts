import { describe, expect, it } from "vitest";
import { explodeBySystem, explodeOffsets, groupBySystem, inCabin, modelForNode, partForNode, physicalNode, type Vec3 } from "./logic";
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

describe("explodeOffsets single node", () => {
  it("leaves a lone node in place", () => expect(explodeOffsets({ a: [1, 2, 3] }, 5).a).toEqual([0, 0, 0]));
});

describe("explodeBySystem", () => {
  it("moves each system out from the model center, then spreads parts inside it", () => {
    const o = explodeBySystem({ a: [2, 0, 0], b: [4, 0, 0], c: [-3, 0, 0] }, { a: "x", b: "x", c: "y" }, 10);
    // group x center 3, group y center -3: groups move +-10 along X; parts in x spread +-3 around that.
    expect(o.a).toEqual([7, 0, 0]);
    expect(o.b).toEqual([13, 0, 0]);
    expect(o.c).toEqual([-10, 0, 0]);
  });
  it("with one system behaves like explodeOffsets", () => {
    const c = { a: [1, 0, 0] as Vec3, b: [-1, 0, 0] as Vec3 };
    expect(explodeBySystem(c, { a: "other", b: "other" }, 2)).toEqual(explodeOffsets(c, 2));
  });
  it("uses a part's own offset, at half length when several systems are in view", () => {
    const c: Record<string, Vec3> = { a: [1, 0, 0], b: [-1, 0, 0] };
    expect(explodeBySystem(c, { a: "x", b: "x" }, 2, { a: [0, 4, 0] }).a).toEqual([0, 4, 0]);
    expect(explodeBySystem(c, { a: "x", b: "y" }, 2, { a: [0, 4, 0] }).a).toEqual([2, 2, 0]);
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

it("knows what sits under the roof", () => {
  for (const n of ["standin_cabin_front_seat__vinyl", "standin_cabin_kick_panel__rh", "standin_steering_wheel", "standin_horn_ring"]) expect(inCabin(n), n).toBe(true);
  for (const n of ["standin_body_roof", "standin_steering_box", "steering_worm_shaft", "battery"]) expect(inCabin(n), n).toBe(false);
});

it("groups finishes by side and preserves every physical mesh owner", () => {
  expect(physicalNode("door__chrome__rh")).toBe("door__rh");
  expect(physicalNode("door__chrome")).toBe("door");
  const names = new Set(models.car.nodes);
  for (const name of names) expect(names.has(physicalNode(name)), name).toBe(true);
});

it("accounts for every catalog part exactly once as modeled or explained", () => {
  const shown = new Set(models.car.nodes.map((n) => partForNode(n, vehicle.parts)?.id));
  const excluded = new Set(Object.keys(models.car.notModeled));
  for (const { id } of vehicle.parts) expect(shown.has(id), id).toBe(!excluded.has(id));
  for (const id of excluded) expect(vehicle.parts.some((p) => p.id === id), id).toBe(true);
});

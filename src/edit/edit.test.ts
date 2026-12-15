import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, InterleavedBuffer, InterleavedBufferAttribute, Mesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { shortcut } from "./keys";
import { splitGeometry, splitMesh } from "./split";
import { freeNodeName, partsTree } from "./tree";
import type { Part } from "../lib/types";

const box = (x: number, segs = 1) => new BoxGeometry(1, 1, 1, segs).translate(x, 0, 0);

describe("splitGeometry", () => {
  it("finds each loose piece, largest first, with only its own vertices", () => {
    const out = splitGeometry(mergeGeometries([box(0), box(5, 2)]));
    expect(out).toHaveLength(2);
    // Box faces do not share vertices, but they share positions, so each box is one piece.
    expect(out.map((g) => g.index!.count)).toEqual([60, 36]);
    out[0].computeBoundingBox();
    expect(out[0].boundingBox!.min.x).toBeGreaterThan(3); // the box with more triangles
    expect(out[1].getAttribute("position").count).toBe(24);
  });

  it("handles non-indexed geometry", () => {
    expect(splitGeometry(mergeGeometries([box(0), box(3)]).toNonIndexed())).toHaveLength(2);
  });

  // GLTFLoader hands over the compressed stand-in car like this: positions padded to four values, so the raw array is not x, y, z in a row.
  it("finds the same pieces when positions are interleaved", () => {
    const g = mergeGeometries([box(0), box(5, 2), box(9)]), pos = g.getAttribute("position"), padded = new Float32Array(pos.count * 4);
    for (let i = 0; i < pos.count; i++) padded.set([pos.getX(i), pos.getY(i), pos.getZ(i), 0], i * 4);
    g.setAttribute("position", new InterleavedBufferAttribute(new InterleavedBuffer(padded, 4), 3, 0));
    const out = splitGeometry(g);
    expect(out.map((p) => p.index!.count)).toEqual([60, 36, 36]);
    out[0].computeBoundingBox();
    expect(out[0].boundingBox!.min.x).toBeCloseTo(4.5);
  });
});

describe("splitMesh", () => {
  it("replaces the mesh with numbered siblings and keeps its transform", () => {
    const g = new Group(), m = new Mesh(mergeGeometries([box(0), box(3)]));
    m.name = "body"; m.position.set(1, 2, 3); g.add(m);
    const made = splitMesh(m);
    expect(g.children.map((c) => c.name)).toEqual(["body_1", "body_2"]);
    expect(made[1].position.toArray()).toEqual([1, 2, 3]);
  });

  it("leaves a single piece alone", () => {
    const g = new Group(), m = new Mesh(box(0)); g.add(m);
    expect(splitMesh(m)).toEqual([]);
    expect(g.children).toEqual([m]);
  });
});

const part = (id: string, system_id: Part["system_id"], ford: string[] = [], geometry_node?: string): Part =>
  ({ id, name: id, system_id, ford_numbers: ford, geometry_node, source_ref: "x", confidence: "unverified" });

describe("partsTree", () => {
  const v = {
    systems: [{ id: "brakes", name: "Brakes" }, { id: "fuel", name: "Fuel" }] as const,
    parts: [part("drum", "brakes", ["B4A-1126-A"]), part("hose", "brakes", ["B4A-2078-A"]), part("odd", "brakes"), part("tank", "fuel", [], "fuel_tank")],
  };
  const tree = partsTree({ systems: [...v.systems], parts: v.parts, assemblies: [] }, ["drum", "drum__rh", "fuel_tank", "standin_x"]);

  it("groups parts by system and basic-number assembly, unknown last", () => {
    expect(tree[0].assemblies.map((a) => a.parts.map((p) => p.part.id))).toEqual([["drum"], ["hose"], ["odd"]]);
    expect(tree[0].assemblies.at(-1)!.label).toBe("No basic number");
  });

  it("links nodes to parts by id, twin suffix or geometry_node, and counts coverage", () => {
    expect(tree[0].assemblies[0].parts[0].nodes).toEqual(["drum", "drum__rh"]);
    expect(tree[1].assemblies[0].parts[0].nodes).toEqual(["fuel_tank"]);
    expect([tree[0].linked, tree[0].total, tree[1].linked]).toEqual([1, 3, 1]);
  });
});

describe("partsTree with assemblies", () => {
  const asm = (id: string, part_ids: string[], parent_id?: string) => ({ id, name: id.toUpperCase(), system_id: "brakes" as const, parent_id, part_ids, source_ref: "x", confidence: "unverified" as const });
  const tree = partsTree({
    systems: [{ id: "brakes", name: "Brakes" }],
    parts: [part("drum", "brakes", ["B4A-1126-A"]), part("cyl", "brakes"), part("hose", "brakes", ["B4A-2078-A"])],
    assemblies: [asm("cylinder", ["cyl"], "brake"), asm("brake", ["drum"])],
  }, []);

  it("lists assemblies depth first with their path, then the parts left over by basic number", () => {
    expect(tree[0].assemblies.map((a) => [a.label, a.parts.map((p) => p.part.id)])).toEqual([["BRAKE", ["drum"]], ["BRAKE / CYLINDER", ["cyl"]], ["2000s brakes", ["hose"]]]);
  });
});

describe("freeNodeName", () => {
  it("uses the id, then the RH twin, then a number", () => {
    expect(freeNodeName("a", new Set())).toBe("a");
    expect(freeNodeName("a", new Set(["a"]))).toBe("a__rh");
    expect(freeNodeName("a", new Set(["a", "a__rh", "a__3"]))).toBe("a__4");
  });
});

describe("shortcut", () => {
  it("reads plain keys and ignores browser shortcuts such as Ctrl+X", () => {
    const key = (k: string, over = {}) => shortcut({ key: k, ctrlKey: false, metaKey: false, altKey: false, ...over });
    expect([key("g"), key("R"), key("s"), key("h"), key("x"), key("Delete"), key("Escape")]).toEqual(["translate", "rotate", "scale", "hide", "remove", "remove", "deselect"]);
    expect([key("x", { ctrlKey: true }), key("x", { metaKey: true }), key("Delete", { altKey: true }), key("q")]).toEqual([null, null, null, null]);
  });
});

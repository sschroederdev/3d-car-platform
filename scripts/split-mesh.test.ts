import { describe, expect, it } from "vitest";
import { BoxGeometry, Group, InterleavedBuffer, InterleavedBufferAttribute, Mesh } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { splitGeometry, splitMesh } from "./split-mesh";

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


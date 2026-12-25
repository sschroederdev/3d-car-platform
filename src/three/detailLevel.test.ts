import { BoxGeometry, BufferAttribute, Mesh, MeshStandardMaterial, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { fullShape, lightShape, mmPerPixel, wantsFull, wear } from "./detailLevel";
import { drawMerged, mergeMeshes } from "./merge";

const box = (name: string, mat: MeshStandardMaterial, x: number, scale = 1) => {
  const m = new Mesh(new BoxGeometry(1, 1, 1), mat);
  m.name = name;
  m.position.x = x;
  m.scale.setScalar(scale);
  m.geometry.deleteAttribute("uv");
  m.geometry.setAttribute("color", new BufferAttribute(new Uint8Array(24 * 3).fill(200), 3, true));
  return m;
};

describe("detail level", () => {
  it("keeps the light car for the whole-car view, also on a sharp screen, and asks for the full one close up", () => {
    expect(wantsFull(mmPerPixel(5.9, 32, 1800), false)).toBe(false);
    expect(wantsFull(mmPerPixel(1.5, 32, 900), false)).toBe(true);
  });

  it("does not flip back and forth at the edge", () => {
    expect(wantsFull(1.3, false)).toBe(false);
    expect(wantsFull(1.3, true)).toBe(true);
  });

  it("changes a mesh's shape without moving it from where it is on its way to", () => {
    const m = box("a", new MeshStandardMaterial(), 1), light = lightShape(m), full = fullShape(box("a", new MeshStandardMaterial(), 1.01, 2));
    wear(m, light);
    m.position.x += 0.5;
    wear(m, full);
    expect(m.position.x).toBeCloseTo(1.51);
    expect(m.scale.x).toBe(2);
    wear(m, light);
    expect(m.position.x).toBeCloseTo(1.5);
    expect(m.geometry).toBe(light.geometry);
  });
});

describe("merged meshes", () => {
  const steel = new MeshStandardMaterial(), rubber = new MeshStandardMaterial();
  const make = () => {
    const meshes = [box("a", steel, 0), box("b", steel, 3, 2), box("c", rubber, 6)];
    meshes.forEach((m) => { wear(m, lightShape(m)); m.castShadow = true; });
    return { meshes, sets: mergeMeshes(meshes, () => "engine") };
  };

  it("joins meshes of one finish, in place and at their own size, and leaves a lone one be", () => {
    const { sets } = make();
    expect(sets.map((s) => s.members.map((m) => m.name))).toEqual([["a", "b"]]);
    const g = sets[0].mesh.geometry;
    g.computeBoundingBox();
    expect(g.boundingBox!.min.toArray()).toEqual([-0.5, -1, -1]);
    expect(g.boundingBox!.max.toArray()).toEqual([4, 1, 1]);
    expect(g.index!.count).toBe(72);
    // Padded colors must stay solid.
    expect([...g.getAttribute("color").array.slice(0, 4)]).toEqual([200, 200, 200, 255]);
  });

  it("does not join systems, so one system can be shown alone", () => {
    const { meshes } = make();
    expect(mergeMeshes(meshes, (m) => m.name)).toEqual([]);
  });

  it("draws the merged mesh only while its members look alike, are all shown and sit in place", () => {
    const { meshes: [a, b], sets } = make(), one = sets[0].mesh;
    drawMerged(sets, () => true);
    expect([one.visible, a.visible, b.visible]).toEqual([true, false, false]);
    drawMerged(sets, (m) => m === a);
    expect([one.visible, a.visible, b.visible]).toEqual([false, true, false]);
    b.material = rubber;
    drawMerged(sets, () => true);
    expect([one.visible, a.visible, b.visible]).toEqual([false, true, true]);
    b.material = steel;
    b.position.add(new Vector3(0, 1, 0));
    drawMerged(sets, () => true);
    expect(one.visible).toBe(false);
  });
});

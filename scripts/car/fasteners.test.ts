// The engine's bolts against what is published about them, and against the parts they hold.
import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, it } from "vitest";
import { engine } from "./engine";
import { entries } from "./kit";
import { ENGINE, LEAN } from "./layout";

engine();

const mesh = (name: string) => { const e = entries.find((q) => q.name === name); if (!e) throw new Error(`no mesh ${name}`); return e.geometry; };
/** A mesh as the engine sees it: from the crankshaft center, with the lean of the engine taken out. */
const inEngine = (name: string) => mesh(name).clone().translate(-ENGINE[0], -ENGINE[1], -ENGINE[2]).rotateZ(-LEAN);
/** Separate bolts in a mesh, each as its points: triangles that share a corner belong together, and so do shapes whose boxes touch. */
function pieces(name: string, turn = 0): Box3[] {
  const g = inEngine(name).rotateX(turn), p = g.getAttribute("position"), i = g.index!, boxes: Box3[] = [];
  for (let t = 0; t < i.count; t += 3) {
    let b = new Box3().setFromPoints([0, 1, 2].map((k) => new Vector3().fromBufferAttribute(p, i.getX(t + k)))).expandByScalar(0.01);
    for (let k = boxes.length - 1; k >= 0; k--) if (boxes[k].intersectsBox(b)) b = b.union(boxes.splice(k, 1)[0]);
    boxes.push(b);
  }
  return boxes;
}
const count: [string, number][] = [
  ["engine_head_bolt_239", 10], ["engine_head_bolt_239__rh", 10], ["engine_main_bearing_cap_bolt_239", 10], ["engine_rod_nut_239", 8], ["engine_rod_nut_239__rh", 8],
  ["engine_rocker_adjusting_nut_239", 8], ["engine_rocker_adjusting_nut_239__rh", 8], ["engine_rocker_cover_nut_239", 2], ["engine_rocker_cover_nut_239__rh", 2],
];

it("draws as many as the engine has: ten head bolts a side, two to a main cap and a rod, one to a rocker arm, two to a rocker cover", () => {
  for (const [name, n] of count) expect(pieces(name, name.startsWith("engine_head") || name.includes("rocker") ? (name.endsWith("__rh") ? -1 : 1) * Math.PI / 4 : 0).length, name).toBe(n);
});

it("makes the head bolts 4.06 and 2.13 in long under the head, and runs each at least a diameter into the block", () => {
  for (const [name, s] of [["engine_head_bolt_239", -1], ["engine_head_bolt_239__rh", 1]] as const) {
    const long = pieces(name, (-s * Math.PI) / 4).map((b) => b.max.y - b.min.y - 0.02 - 0.291).sort((a, b) => a - b); // the rest is the head of the bolt and the margin above
    long.slice(0, 5).forEach((l) => expect(l).toBeCloseTo(2.13, 2));
    long.slice(5).forEach((l) => expect(l).toBeCloseTo(4.06, 2));
    for (const b of pieces(name, (-s * Math.PI) / 4)) expect(9.75 - b.min.y, "depth below the deck").toBeGreaterThan(0.4375);
  }
});

it("seats every head bolt on the head: metal right under it, none over it", () => {
  const head = new Mesh(inEngine("engine_heads_239__rh"), new MeshBasicMaterial({ side: DoubleSide })), up = new Vector3(0, 1, 0).applyAxisAngle(new Vector3(1, 0, 0), Math.PI / 4);
  for (const b of pieces("engine_head_bolt_239__rh", -Math.PI / 4)) {
    const seat = b.max.y - 0.01 - 0.291, at = b.getCenter(new Vector3()).setY(seat + 0.1).add(new Vector3(0.27, 0, 0)); // beside the shank, under the hex
    const from = at.applyAxisAngle(new Vector3(1, 0, 0), Math.PI / 4), below = new Raycaster(from, up.clone().negate()).intersectObject(head)[0];
    expect(below?.distance ?? Infinity, `seat at x ${b.min.x.toFixed(1)}`).toBeLessThan(0.12);
    const over = new Raycaster(from, up).intersectObject(head)[0];
    expect(over?.distance ?? Infinity, `room over the head at x ${b.min.x.toFixed(1)}`).toBeGreaterThan(0.3);
  }
});

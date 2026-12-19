// Wheels, tires and wheel covers, built in SolidCraft (solidcraft/wheel-parts.ts). Sourced: 6.70-15 tire, 15 x 5K rim, 0.062 in offset,
// five studs on a 4.5 in circle (Ford's shop manual supplement 7098-54, p. 151, and the 1954 sheet).
import * as THREE from "three";
import { bothSides, deg, fuse, mirror, part, soft, solid, turn, type Geo, type P3 } from "./kit";
import { CAMBER, TOE_IN, TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";
import { TIRE } from "./solidcraft/wheel-parts";

/** The whole tire from one pitch of it, without the faces where two pitches meet, and with its whitewall painted. */
function wholeTire(g: Geo): Geo {
  const pitch = (Math.PI * 2) / TIRE.pitches, p = g.getAttribute("position"), keep: number[] = [], i = g.index!;
  const seam = (v: number) => { const a = Math.atan2(p.getX(v), p.getY(v)); return Math.abs(Math.abs(a) - pitch / 2) < 1e-4 ? Math.sign(a) : 0; };
  for (let t = 0; t < i.count; t += 3) { const v = [i.getX(t), i.getX(t + 1), i.getX(t + 2)], s = v.map(seam); if (!s[0] || s[0] !== s[1] || s[1] !== s[2]) keep.push(...v); }
  const c = g.getAttribute("color"), white = new THREE.Color(0xeee9dc), [w0, w1] = TIRE.white;
  for (let v = 0; v < p.count; v++) { const r = Math.hypot(p.getX(v), p.getY(v)); if (p.getZ(v) > 0 && r > w0 && r < w1) c.setXYZ(v, white.r, white.g, white.b); }
  g.setIndex(keep);
  return soft(fuse(Array.from({ length: TIRE.pitches }, (_, k) => turn(g.clone(), "z", k * pitch))));
}

/** Toe-in per wheel, from the total measured across the front and back of the tires at hub height. */
export const TOE = Math.atan(TOE_IN / 2 / (2 * WHEEL_Y));
/**
 * Sets a shape that turns with the right front wheel, already in place, to the alignment: toed in about the wheel center, then tipped
 * out at the top about the middle of the tread on the road, so the track stays 58 in where the tire meets the ground.
 */
export const aligned = (g: Geo) => turn(turn(g, "y", TOE, [XF, WHEEL_Y, TRACK_F / 2]), "x", deg(CAMBER), [XF, 0, TRACK_F / 2]);

export function wheels() {
  const tire = wholeTire(solid("tire")), rim = soft(solid("steelWheel")), cover = soft(solid("wheelCover"));
  for (const [end, x, track] of [["front", XF, TRACK_F], ["rear", XR, TRACK_R]] as const) {
    const c: P3 = [x, WHEEL_Y, track / 2], at = (g: Geo) => g.clone().translate(...c), on = (g: Geo) => (end === "front" ? aligned(at(g)) : at(g));
    bothSides("suspension", `standin_tire_${end}`, "tire", [0, 0, 46], on(tire), { sourced: "6.70-15 tire at the radius that gives 753 turns per mile, which is also the 13.4 in static loaded radius Ford gives for a Victoria with automatic (shop manual supplement, p. 151; 13.10 in with 6.70-15 tires). Front wheels set to the middle of Ford's alignment: 3/4 degree camber, 3/32 in toe-in (p. 72, p. 151). Whitewall as wide as on a photo of a 1954 Victoria.", need: "Brand and tread of the tires on the car, and the width of the whitewall.", value: 3 });
    bothSides("suspension", `standin_wheel_${end}`, "paint", [0, 0, 56], on(rim), { sourced: "15 x 5K rim with a 0.062 in offset, five studs on a 4.5 in circle: shop manual supplement, p. 151.", need: "Photo of a wheel with its cover off, from the front and from the back.", value: 2 });
    // Turned around, not mirrored, so the crest reads right on both sides of the car.
    const name = `standin_wheel_cover_${end}`;
    part("suspension", `${name}__rh`, "chrome", [0, 0, 66], on(cover));
    part("suspension", name, "chrome", [0, 0, -66], ((g: Geo) => (end === "front" ? mirror(aligned(mirror(g))) : g))(turn(at(cover), "y", Math.PI, [x, 0, 0])), { sourced: "Full cover with a ribbed step and the crest on red, read off photos of two 1954 Victorias.", need: "Diameter of a cover, and how far its center stands out.", value: 3 });
  }
}

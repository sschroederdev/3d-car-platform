// Wheels, tires and wheel covers, built in SolidCraft (solidcraft/wheel-parts.ts). Sourced: 6.70-15 tire, 15 x 5K rim, 0.062 in offset,
// five studs on a 4.5 in circle (Ford's shop manual supplement 7098-54, p. 151, and the 1954 sheet).
import * as THREE from "three";
import { bothSides, part, soft, solid, turn, type Geo, type P3 } from "./kit";
import { TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";
import { TIRE } from "./solidcraft/wheel-parts";

/** The solid's tread ribs are straight. Shift every other point sideways, which turns their edges into the zigzag of a bias ply tread, and paint the whitewall. */
function tread(g: Geo): Geo {
  const p = g.getAttribute("position"), c = g.getAttribute("color"), white = new THREE.Color(0xeee9dc), [w0, w1] = TIRE.white;
  const at = (i: number) => Math.hypot(p.getX(i), p.getY(i)), angle = (i: number) => Math.round(((Math.atan2(p.getY(i), p.getX(i)) * 180) / Math.PI + 360) * 20) % 7200;
  const belt = (i: number) => at(i) > TIRE.radius - 0.5 && Math.abs(p.getZ(i)) < TIRE.groove;
  const order = [...new Set(Array.from({ length: p.count }, (_, i) => i).filter(belt).map(angle))].sort((a, b) => a - b);
  const side = new Map(order.map((a, i) => [a, i % 2 ? 0.07 : -0.07]));
  for (let i = 0; i < p.count; i++) {
    const r = at(i), z = p.getZ(i);
    if (z > 0 && r > w0 && r < w1) c.setXYZ(i, white.r, white.g, white.b);
    if (belt(i)) p.setZ(i, z + side.get(angle(i))!);
  }
  return soft(g);
}

export function wheels() {
  const tire = tread(solid("tire")), rim = soft(solid("steelWheel")), cover = soft(solid("wheelCover"));
  for (const [end, x, track] of [["front", XF, TRACK_F], ["rear", XR, TRACK_R]] as const) {
    const c: P3 = [x, WHEEL_Y, track / 2], on = (g: Geo) => g.clone().translate(...c);
    bothSides("suspension", `standin_tire_${end}`, "rubber", [0, 0, 46], on(tire), { sourced: "6.70-15 tire at the radius that gives 753 turns per mile. Whitewall as wide as on a photo of a 1954 Victoria.", need: "Brand and tread of the tires on the car, and the width of the whitewall.", value: 3 });
    bothSides("suspension", `standin_wheel_${end}`, "paint", [0, 0, 56], on(rim), { sourced: "15 x 5K rim with a 0.062 in offset, five studs on a 4.5 in circle: shop manual supplement, p. 151.", need: "Photo of a wheel with its cover off, from the front and from the back.", value: 2 });
    // Turned around, not mirrored, so the crest reads right on both sides of the car.
    const name = `standin_wheel_cover_${end}`;
    part("suspension", `${name}__rh`, "chrome", [0, 0, 66], on(cover));
    part("suspension", name, "chrome", [0, 0, -66], turn(on(cover), "y", Math.PI, [x, 0, 0]), { sourced: "Full cover with a ribbed step and the crest on red, read off photos of two 1954 Victorias.", need: "Diameter of a cover, and how far its center stands out.", value: 3 });
  }
}

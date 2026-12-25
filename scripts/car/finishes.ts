// Which finish each surface of the car gets. The call that makes a part names the finish of its main surface. Many parts hold
// more than one material (a rubber bush in a steel sleeve, lining on a brake shoe), and the colors tell them apart.
// A glTF mesh has one material, so split() cuts such a part into one mesh per finish when the model is written.
// Only the surface is decided here: shapes and colors stay as they were drawn.
import { Color } from "three";
import { INTERIOR } from "./colors";
import { C, type Entry, type Finish } from "./kit";

type Rules = Record<number, Finish>;
const BARE: Finish[] = ["iron", "steel", "sheet", "aluminum"];

/** Colors that stand for one material wherever they appear. */
export const COLOR_FINISH: Rules = {
  [C.steel]: "steel", [C.bright]: "steel", [C.cast]: "iron", [C.castDark]: "iron", [C.alu]: "aluminum", [C.chrome]: "chrome",
  [C.rubber]: "rubber", [C.bakelite]: "plastic", [C.lining]: "lining", [C.gasket]: "felt", 0x2b2621: "felt", [INTERIOR]: "interior",
};
/** Black on a bare metal part is paint. On anything else it is just a black part. */
const BLACK: Finish = "enamel";

const METAL: Rules = { [C.castDark]: "steel", [C.cast]: "steel", [C.alu]: "steel" };
const DIAL: Rules = { 0x10151a: "dial", 0x1d2328: "dial", 0xdfe3c8: "dial", 0xb01818: "dial", 0x4a1012: "dial", [C.red]: "dial", [C.white]: "dial", 0x7a1414: "dial" };

/** Where a color means something else on one part. These win, however small the surface. */
export const PART_FINISH: Record<string, Rules> = {
  // Spring steel and hardened steel drawn in the dark tones of a casting, and bearing metal drawn in the tone of aluminum.
  engine_valve_springs_239: METAL, engine_breather_screen: METAL, engine_timing_chain: METAL, engine_main_bearings_239: METAL, engine_rod_bearings_239: METAL,
  brake_front_wheel_bearings: METAL, brake_front_anchor_pin: METAL, standin_rear_brake_hardware: METAL,
  steering_worm_gear: METAL, steering_worm_bearing_race: METAL, steering_sector_shaft: METAL,
  // Glazed porcelain.
  spark_plugs: { [C.white]: "plastic" },
  // Fiber spacers and gaskets between die-cast bodies.
  carburetor: { 0x4a3f33: "felt" }, fuel_pump_v8: { 0x4a3f33: "felt" },
  // What the washers are made of is not known, so they stay as they were.
  susp_ball_joint_washer_kit: { [C.gasket]: "rubber" },
  // What the strap pads are made of is not known either.
  fuel_tank_strap_pads: { [C.black]: "steel" },
  distributor: { 0x5d2a1a: "plastic" }, ign_switch: { 0x141416: "plastic" }, light_switch: { 0x141416: "plastic" },
  standin_body_cowl: { 0x151516: "chassis" },
  standin_body_plate: { 0xe9e6da: "enamel", 0x1b2a4a: "enamel" },
  speedometer_head: { ...DIAL, 0x17181a: "dial" }, speedometer_front_housing: DIAL, fuel_gauge: DIAL, temp_gauge: DIAL, charge_indicator_light: { 0x4a1012: "dial" }, oil_pressure_indicator_light: { 0x4a1012: "dial" }, standin_cabin_clock: DIAL,
  standin_cabin_radio: { ...DIAL, 0x141416: "plastic" }, standin_cabin_heater_control: { ...DIAL, 0x22262a: "dial", 0x141416: "plastic" },
  standin_cabin_speaker_grille: { 0x3a3833: "felt" },
  standin_cabin_parking_brake: { 0x141416: "plastic", [C.white]: "plastic" },
  standin_cabin_pedals: { 0x1b1b1d: "rubber" },
  dome_lamp: { 0xf3e3c0: "lens" },
  // Emblems have no entry on purpose: they stay exactly as they are (docs/decisions/0003-copyright.md).
};

/** A finish covering less of a part than this stays with the main one, so a bolt does not cost a mesh of its own. */
const SPECK = 0.01;

/** One mesh per finish. The main one keeps the part's name; the others add the finish: "brake_front_shoe_primary__lining", and "__rh" stays last. */
export function split(e: Entry): Entry[] {
  const g = e.geometry, p = g.getAttribute("position"), c = g.getAttribute("color"), index = g.index!, rh = e.name.endsWith("__rh") ? "__rh" : "", base = e.name.slice(0, e.name.length - rh.length);
  const own = PART_FINISH[base] ?? {}, tone = new Color(), tris = new Map<Finish, number[]>(), area = new Map<Finish, number>(), fixed = new Set<Finish>();
  // Colors are stored as floats: read each back as the hex it was drawn in. A triangle goes by its first corner.
  const hexes = new Map<string, number>(), hexOf = (i: number) => {
    const key = `${c.getX(i)},${c.getY(i)},${c.getZ(i)}`;
    if (!hexes.has(key)) hexes.set(key, tone.setRGB(c.getX(i), c.getY(i), c.getZ(i)).getHex());
    return hexes.get(key)!;
  };
  for (let t = 0; t < index.count; t += 3) {
    const [i, j, k] = [index.getX(t), index.getX(t + 1), index.getX(t + 2)], hex = hexOf(i);
    const f = own[hex] ?? (hex === C.black && BARE.includes(e.finish) ? BLACK : COLOR_FINISH[hex]) ?? e.finish;
    if (hex in own) fixed.add(f);
    const [ax, ay, az] = [p.getX(j) - p.getX(i), p.getY(j) - p.getY(i), p.getZ(j) - p.getZ(i)], [bx, by, bz] = [p.getX(k) - p.getX(i), p.getY(k) - p.getY(i), p.getZ(k) - p.getZ(i)];
    const size = Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) / 2;
    if (!tris.has(f)) tris.set(f, []);
    tris.get(f)!.push(i, j, k);
    area.set(f, (area.get(f) ?? 0) + size);
  }
  // A part whose main finish covers nothing is drawn in the finish that covers most of it.
  const ranked = [...area].sort((a, b) => b[1] - a[1]), main = area.has(e.finish) ? e.finish : ranked[0][0], whole = ranked.reduce((s, [, a]) => s + a, 0);
  for (const [f, a] of ranked) if (f !== main && a < SPECK * whole && !fixed.has(f)) { tris.get(main)!.push(...tris.get(f)!); tris.delete(f); }
  if (tris.size === 1) return [{ ...e, finish: main }];
  return [main, ...[...tris.keys()].filter((f) => f !== main)].map((f) => {
    const part = g.clone();
    part.setIndex(tris.get(f)!);
    return { ...e, name: f === main ? e.name : `${base}__${f}${rh}`, finish: f, geometry: compact(part) };
  });
}

/** Drops the vertices no triangle uses. */
function compact(g: Entry["geometry"]): Entry["geometry"] {
  const at = new Map<number, number>(), index = Array.from(g.index!.array, (i) => { if (!at.has(i)) at.set(i, at.size); return at.get(i)!; });
  for (const [name, a] of Object.entries(g.attributes)) {
    const out = new Float32Array(at.size * a.itemSize);
    for (const [from, to] of at) for (let k = 0; k < a.itemSize; k++) out[to * a.itemSize + k] = a.getComponent(from, k);
    g.setAttribute(name, new (a.constructor as new (d: Float32Array, n: number) => typeof a)(out, a.itemSize));
  }
  g.setIndex(index);
  return g;
}

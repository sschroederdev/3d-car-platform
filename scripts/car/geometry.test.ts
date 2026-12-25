// Checks the stand-in model against the sizes Ford printed. Sources: shop manual supplement 7098-54 (pages as cited, see
// research/geometry-7098-54.md) and the 1954 AMA specification sheet (research/factory-spec-sheet-1954.md).
import { Box3, DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { body } from "./body";
import { trim } from "./body-trim";
import { AT, SHOE, SPINDLE_BOLTS, TILT } from "./brakes";
import { cabin } from "./cabin";
import { drivetrainAndBrakes } from "./drivetrain-brakes";
import { electrical } from "./electrical";
import { engine } from "./engine";
import { fuelAndCooling } from "./fuel-cooling";
import { deg, entries } from "./kit";
import { CAMBER, CASTER, LOADED_RADIUS, TOE_IN, TRACK_F, TRACK_R, WHEEL_Y, XF, XR } from "./layout";
import { REAR_SPRING, X0 } from "./solidcraft/running-gear-parts";
import { FRAME_Y, HIGH, LOW, suspensionAndSteering } from "./suspension-steering";
import { wheels } from "./wheels";

if (!entries.length) { engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin(); }

const mesh = (name: string) => { const e = entries.find((q) => q.name === name); if (!e) throw new Error(`no mesh ${name}`); return e.geometry; };
const points = (name: string) => { const p = mesh(name).getAttribute("position"); return Array.from({ length: p.count }, (_, i) => new Vector3(p.getX(i), p.getY(i), p.getZ(i))); };
const box = (name: string) => { const g = mesh(name); g.computeBoundingBox(); return g.boundingBox!.clone() as Box3; };
const mean = (ps: Vector3[]) => ps.reduce((a, p) => a.add(p), new Vector3()).divideScalar(ps.length);
const center = (name: string) => box(name).getCenter(new Vector3());
const frame = new Mesh(mesh("standin_frame"), new MeshBasicMaterial({ side: DoubleSide }));
const down = (x: number, z: number) => new Raycaster(new Vector3(x, 40, z), new Vector3(0, -1, 0)).intersectObject(frame)[0];

describe("wheels and tires", () => {
  it("puts the axles 115.5 in apart (AMA sheet p.1)", () => {
    for (const rh of ["", "__rh"]) expect(Math.abs(center(`standin_tire_front${rh}`).x - center(`standin_tire_rear${rh}`).x - 115.5), rh).toBeLessThan(0.05);
  });

  it("stands the tires on the road with Ford's tread, 58 in front (7098-54 p.151) and 56 in rear (AMA sheet)", () => {
    for (const [end, track] of [["front", TRACK_F], ["rear", TRACK_R]] as const) {
      const foot = (name: string) => { const ps = points(name), low = Math.min(...ps.map((p) => p.y)), zs = ps.filter((p) => p.y < low + 0.3 && Math.abs(p.x - (end === "front" ? XF : XR)) < 2).map((p) => p.z); return { low, z: (Math.min(...zs) + Math.max(...zs)) / 2 }; };
      const r = foot(`standin_tire_${end}__rh`), l = foot(`standin_tire_${end}`);
      expect(Math.abs(r.low), `${end} tire on the road`).toBeLessThan(0.05);
      expect(Math.abs(r.z - l.z - track), `${end} tread at the road`).toBeLessThan(0.15);
    }
  });

  it("holds the wheel centers at the static loaded radius, 13.10 to 13.4 in (7098-54 p.151)", () => {
    expect(WHEEL_Y).toBeGreaterThanOrEqual(LOADED_RADIUS.passenger - 0.05);
    expect(WHEEL_Y).toBeLessThanOrEqual(LOADED_RADIUS.victoriaAutomatic + 0.05);
    for (const name of ["standin_wheel_rear__rh", "standin_wheel_rear"]) expect(Math.abs(center(name).y - WHEEL_Y), name).toBeLessThan(0.05);
  });

  it("aligns the front wheels inside Ford's ranges: camber 1/4 to 1 1/4 degree, toe-in 1/16 to 1/8 in (7098-54 p.72 and p.151)", () => {
    expect(CAMBER).toBeGreaterThanOrEqual(0.25); expect(CAMBER).toBeLessThanOrEqual(1.25);
    expect(TOE_IN).toBeGreaterThanOrEqual(1 / 16); expect(TOE_IN).toBeLessThanOrEqual(1 / 8);
    let toe = 0;
    for (const [rh, k] of [["__rh", 1], ["", -1]] as const) {
      const ps = points(`standin_tire_front${rh}`), c = mean([...ps]);
      // Tilt from the top and bottom of the tread, toe from its front and back at hub height. Outward is +z on the right.
      const band = (f: (p: Vector3) => boolean) => mean(ps.filter(f));
      const top = band((p) => p.y > c.y + 12.5 && Math.abs(p.x - c.x) < 3), low = band((p) => p.y < c.y - 12.5 && Math.abs(p.x - c.x) < 3);
      const fore = band((p) => p.x > c.x + 12.5 && Math.abs(p.y - c.y) < 3), aft = band((p) => p.x < c.x - 12.5 && Math.abs(p.y - c.y) < 3);
      const camber = Math.atan2(k * (top.z - low.z), top.y - low.y) * (180 / Math.PI);
      expect(camber, `camber ${rh || "lh"}`).toBeGreaterThan(0.25);
      expect(camber, `camber ${rh || "lh"}`).toBeLessThan(1.25);
      toe += k * (aft.z - fore.z) * ((2 * WHEEL_Y) / (fore.x - aft.x));
    }
    expect(toe, "total toe-in").toBeGreaterThanOrEqual(1 / 16 - 0.005);
    expect(toe, "total toe-in").toBeLessThanOrEqual(1 / 8 + 0.005);
  });

  it("leans the steering axis back 0 to 1 degree for caster (7098-54 p.72 and p.151)", () => {
    const caster = Math.atan2(LOW[0] - HIGH[0], HIGH[1] - LOW[1]) / deg(1);
    expect(caster).toBeGreaterThanOrEqual(0); expect(caster).toBeLessThanOrEqual(1);
    expect(caster).toBeCloseTo(CASTER, 5);
  });
});

describe("frame, Victoria and Skyliner (7098-54 p.66 fig. 4)", () => {
  const b = box("standin_frame");
  it("is 178 51/64 in long, within Ford's 1/8 in", () => {
    expect(Math.abs(b.max.x - X0), "front end").toBeLessThan(0.05);
    expect(Math.abs(b.max.x - b.min.x - (178 + 51 / 64))).toBeLessThan(1 / 8);
  });
  it("is 35 13/16 in across the front end and 44 1/4 across the rear end", () => {
    const across = (near: number) => { const zs = points("standin_frame").filter((p) => Math.abs(p.x - near) < 0.6).map((p) => p.z); return Math.max(...zs) - Math.min(...zs); };
    expect(Math.abs(across(X0 - 0.3) - (35 + 13 / 16))).toBeLessThan(1 / 8);
    expect(Math.abs(across(b.min.x + 0.3) - 44.25)).toBeLessThan(1 / 8);
  });
  it("rises 10 1/2 in over the axle above the main top of the rails", () => {
    expect(Math.abs(b.max.y - FRAME_Y - 10.5)).toBeLessThan(1 / 8);
  });
  it("has its holes and body bracket holes where Ford prints them", () => {
    const holes: [number, number][] = [[39 + 17 / 32, 33.125], [51 + 11 / 16, 49 + 13 / 16], [88, 51], [99 + 17 / 32, 51], [111 + 45 / 64, 53 + 3 / 8], [125 + 23 / 32, 40.25], [152 + 7 / 32, 39 + 11 / 16], [175 + 37 / 64, 42.75]];
    for (const [d, apart] of holes) for (const k of [1, -1]) {
      const x = X0 - d, z = (k * apart) / 2, at = `${d} in back, ${apart} in apart`;
      const metal = down(x, z + 0.7) ?? down(x, z - 0.7) ?? down(x + 0.7, z), open = down(x, z);
      expect(metal, `metal around the hole at ${at}`).toBeDefined();
      expect(open?.point.y ?? -Infinity, `open hole at ${at}`).toBeLessThan(metal!.point.y - 0.5); // through the top, maybe onto what lies below
    }
  });
});

describe("springs (7098-54 p.153)", () => {
  it("makes the front coil 9.59 in tall at normal load, of 0.678 in wire", () => {
    for (const rh of ["", "__rh"]) { const b = box(`standin_front_coil_spring${rh}`); expect(Math.abs(b.max.y - b.min.y - 9.59), rh).toBeLessThan(0.1); }
  });
  it("makes the rear leaf spring 53 x 2 in, nearly flat under load, with its front eye 3 1/8 in under the main top of the frame (p.66)", () => {
    const [f, r] = [REAR_SPRING.front, REAR_SPRING.rear];
    expect(Math.abs(Math.hypot(f[0] - r[0], f[1] - r[1]) - 53), "eye to eye").toBeLessThan(0.1);
    expect(REAR_SPRING.width).toBe(2);
    expect(Math.abs(WHEEL_Y + f[1] - (FRAME_Y - 3.125)), "front eye under the frame").toBeLessThan(0.05);
    // Load opening: how far the line between the eyes runs above the main leaf at the axle. Ford prints 0.38 in.
    const line = f[1] + ((r[1] - f[1]) * f[0]) / (f[0] - r[0]);
    expect(Math.abs(line - REAR_SPRING.mid - 0.38), "load opening").toBeLessThan(0.1);
  });
});

describe("suspension hardware against the pictures in 7098-54", () => {
  it("keeps the upper arm shims within Ford's limit of 9/16 in and at both bolts (p.72 and 73, fig. 17)", () => {
    const b = box("susp_upper_arm_shim__rh"), bolts = box("susp_upper_arm_shaft_bolt__rh");
    expect(b.max.z - b.min.z).toBeGreaterThanOrEqual(1 / 32);
    expect(b.max.z - b.min.z).toBeLessThanOrEqual(9 / 16);
    expect(b.min.x).toBeLessThan(bolts.min.x + 0.2); expect(b.max.x).toBeGreaterThan(bolts.max.x - 0.2);
  });

  it("stacks cover, seal, retainer and castle nut along each ball stud (p.67, fig. 6)", () => {
    for (const [which, k] of [["upper", -1], ["lower", 1]] as const) {
      const ys = ["cover", ...(k < 0 ? ["dust_shield"] : []), "seal", "retainer", "nut"].map((n) => center(`susp_${which}_ball_joint_${n}__rh`).y * k);
      expect(ys, which).toEqual([...ys].sort((a, b) => a - b));
    }
  });

  it("puts the stabilizer link just inboard of the lower ball joint and outboard of the bumper (p.67, fig. 5)", () => {
    const z = (n: string) => center(`${n}__rh`).z;
    expect(z("susp_stabilizer_link_bolt")).toBeLessThan(LOW[2] - 1.5);
    expect(z("susp_stabilizer_link_bolt")).toBeGreaterThan(z("susp_lower_arm_bumper"));
  });

  it("loops both rear spring clips over the axle and down through the plate (p.73, fig. 19)", () => {
    const clip = box("susp_rear_spring_clip__rh"), plate = box("susp_rear_spring_clip_plate__rh");
    expect(clip.max.y).toBeGreaterThan(WHEEL_Y + 1.5);
    expect(clip.min.y).toBeLessThan(plate.min.y);
  });
});

describe("brakes (7098-54 p.151 table and p.99 fig. 1)", () => {
  /** Points of a rear brake part from the wheel center: distance from the axle line, and place across the car. */
  const about = (name: string) => points(name).map((p) => ({ r: Math.hypot(p.x - XR, p.y - WHEEL_Y), z: p.z }));

  it("makes the drums 10 in inside, round to 0.005 in", () => {
    const inner = about("brake_rear_drum__rh").filter((p) => p.r > 4.9 && p.r < 5.02 && p.z < TRACK_R / 2 - 0.5);
    expect(inner.length).toBeGreaterThan(200);
    for (const p of inner) expect(Math.abs(p.r - SHOE.drum)).toBeLessThan(0.05);
    expect(SHOE.drum * (1 - Math.cos(Math.PI / 128))).toBeLessThan(0.005);
  });

  it("gives the shoes Ford's lining width, and room for them inside the drum", () => {
    for (const [name, width] of [["standin_rear_shoes__rh", 1.75], ["brake_front_shoe_primary__rh", 2.25]] as const) {
      const [f, l] = name.startsWith("brake_front") ? [0.03, 0.12] : [0.002, 0]; // camber and toe widen the box of a front shoe
      const b = box(name), w = b.max.z - b.min.z;
      expect(w, name).toBeGreaterThan(width - 0.005);
      expect(w, name).toBeLessThan(width + f + l);
    }
    const out = Math.max(...about("standin_rear_shoes__rh").map((p) => p.r));
    expect(out).toBeCloseTo(SHOE.drum - 0.01, 2);
    expect(SHOE.length).toBe(10.84);
    expect(SHOE.web).toBe(3 / 16);
  });

  it("leans the front brake back 16 1/2 degrees with the anchor pin at the top", () => {
    const pin = center("brake_front_anchor_pin__rh"), lean = Math.atan2(XF - pin.x, pin.y - WHEEL_Y) / deg(1);
    expect(TILT).toBe(16.5);
    expect(Math.abs(lean - TILT)).toBeLessThan(2);
    expect(AT.anchor[1]).toBeLessThan(SHOE.drum);
  });

  it("sets the upper pair of spindle bolts closer together than the lower pair", () => {
    expect(SPINDLE_BOLTS.upper[0]).toBeLessThan(SPINDLE_BOLTS.lower[0]);
  });
});

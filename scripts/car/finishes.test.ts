import { expect, it } from "vitest";
import models from "../../src/three/models.json";
import { baseNode } from "../../src/three/logic";
import { body } from "./body";
import { trim } from "./body-trim";
import { cabin } from "./cabin";
import { drivetrainAndBrakes } from "./drivetrain-brakes";
import { electrical } from "./electrical";
import { engine } from "./engine";
import { COLOR_FINISH, PART_FINISH, split } from "./finishes";
import { fuelAndCooling } from "./fuel-cooling";
import { box, entries, FINISH, fuse, ink, type Entry } from "./kit";
import { suspensionAndSteering } from "./suspension-steering";
import { wheels } from "./wheels";

engine(); fuelAndCooling(); drivetrainAndBrakes(); suspensionAndSteering(); wheels(); electrical(); body(); trim(); cabin();
const meshes = entries.flatMap(split), finish = (name: string) => meshes.find((m) => m.name === name)?.finish;

it("cuts a part into one mesh per finish, the main one under the plain name", () => {
  const e: Entry = { system: "body", name: "thing__rh", finish: "cloth", out: [1, 2, 3], geometry: fuse([ink(0x123456, box([0, 0, 0], [4, 4, 4])), ink(0xe4e6e8, box([9, 0, 0], [2, 2, 2])), ink(0x232325, box([20, 0, 0], [0.1, 0.1, 0.1]))]) };
  const out = split(e);
  expect(out.map((m) => [m.name, m.finish])).toEqual([["thing__rh", "cloth"], ["thing__chrome__rh", "chrome"]]); // the speck of rubber is too small for a mesh of its own
  expect(out.every((m) => m.out === e.out && m.system === "body" && baseNode(m.name) === "thing")).toBe(true);
  expect(out.reduce((n, m) => n + m.geometry.index!.count, 0)).toBe(e.geometry.index!.count);
});

it("loses no triangle and renames no mesh", () => {
  const count = (l: Entry[]) => l.reduce((n, m) => n + m.geometry.index!.count, 0);
  expect(count(meshes)).toBe(count(entries));
  expect(entries.filter((e) => !meshes.some((m) => m.name === e.name)).map((e) => e.name)).toEqual([]);
  expect(new Set(meshes.map((m) => m.name)).size).toBe(meshes.length);
});

it("names only parts and colors the car has", () => {
  for (const name of Object.keys(PART_FINISH)) expect(entries.some((e) => e.name === name), name).toBe(true);
  for (const f of [...Object.values(COLOR_FINISH), ...Object.values(PART_FINISH).flatMap((r) => Object.values(r))]) expect(Object.keys(FINISH)).toContain(f);
});

it("uses every finish", () => {
  expect(Object.keys(FINISH).filter((f) => !meshes.some((m) => m.finish === f))).toEqual([]);
});

// What each part was made of. A part that slips back to a wrong finish gets a wrong surface in the viewer.
const WANT: Record<string, string[]> = {
  paint: ["standin_body_hood", "standin_body_door", "standin_body_roof", "standin_body_quarter_panel", "standin_headlamp_ring", "standin_wheel_front"],
  interior: ["standin_cabin_instrument_panel", "standin_cabin_garnish", "standin_cabin_ash_tray", "standin_body_door__interior", "standin_cabin_door_trim__interior", "standin_cabin_quarter_trim__interior"],
  enamel: ["standin_oil_pan", "fuel_air_cleaner", "engine_rocker_covers_239", "generator", "starter", "coil", "regulator", "standin_body_firewall"],
  chassis: ["standin_frame", "standin_lower_arm", "brake_front_backing_plate", "standin_body_floor", "standin_body_inner_fender", "standin_body_grille_opening", "standin_rear_axle"],
  engine: ["engine_block_239", "engine_heads_239", "engine_intake_manifold_239"],
  iron: ["brake_front_drum", "standin_exhaust_manifold", "brake_master_cylinder", "starter__iron"],
  sheet: ["fuel_tank", "engine_muffler"],
  aluminum: ["engine_pistons_239", "carb_v8_main_body", "standin_cabin_sill_plate"],
  lens: ["tail_lamp_lens", "tail_lamp_lens__rh"],
  tire: ["standin_tire_front", "standin_tire_rear"],
  rubber: ["body_windshield_seal_hardtop", "body_door_seals_hardtop", "cooling_upper_hose", "standin_cabin_floor_mats", "standin_cabin_pedals__rubber"],
  plastic: ["battery", "standin_steering_wheel", "standin_cabin_panel_knobs", "dist_v8_cap"],
  dial: ["speedometer_head", "fuel_gauge__dial", "standin_cabin_clock__dial"],
  lining: ["brake_front_shoe_primary__lining", "brake_front_shoe_secondary__lining", "standin_rear_shoes__lining", "clutch_disc_v8__lining"],
  felt: ["fuel_filter", "body_cowl_lace", "body_quarter_window_front_seals", "body_quarter_window_anti_rattlers", "engine_rocker_cover_gaskets"],
  headliner: ["standin_cabin_headliner", "standin_cabin_sun_visors", "standin_cabin_package_shelf"],
  cloth: ["standin_cabin_front_seat", "standin_cabin_rear_seat", "standin_cabin_door_trim", "standin_cabin_quarter_trim"],
  vinyl: ["standin_cabin_front_seat__vinyl", "standin_cabin_rear_seat__vinyl", "standin_cabin_door_trim__vinyl", "standin_cabin_quarter_trim__vinyl"],
  carpet: ["standin_cabin_carpet"],
};
for (const [want, names] of Object.entries(WANT)) it(`gives the ${want} parts that finish`, () => {
  expect(Object.fromEntries(names.map((n) => [n, finish(n)]))).toEqual(Object.fromEntries(names.map((n) => [n, want])));
});

it("keeps body paint on the outside of the car only", () => {
  const outside = /^standin_(body_(front_fender|door|quarter_panel|hood|front_panel|cowl|roof|roof_post|trunk_lid|rear_panel|door_opening|windshield_corners)|headlamp_ring|wheel_(front|rear))(__rh)?$/;
  expect(meshes.filter((m) => m.finish === "paint" && !outside.test(m.name)).map((m) => m.name)).toEqual([]);
});

it("keeps the seat weave on upholstery only", () => {
  const upholstery = /^standin_cabin_(front_seat|rear_seat|door_trim|quarter_trim|rear_post_trim|kick_panel)(__rh)?$/;
  expect(meshes.filter((m) => m.finish === "cloth" && !upholstery.test(m.name)).map((m) => m.name)).toEqual([]);
});

it("matches the committed model", () => {
  expect([...models.car.nodes].sort()).toEqual(meshes.map((m) => m.name).sort());
});

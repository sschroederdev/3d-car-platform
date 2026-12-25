import type { Part } from "../lib/types";

export type Vec3 = [number, number, number];

/** Exploded-view offset per node: push each node center away from the assembly center by `factor`. */
export function explodeOffsets(centers: Record<string, Vec3>, factor: number): Record<string, Vec3> {
  const names = Object.keys(centers);
  if (names.length < 2) return Object.fromEntries(names.map((n) => [n, [0, 0, 0] as Vec3])); // nothing to spread apart
  const mid = [0, 1, 2].map((i) => names.reduce((s, n) => s + centers[n][i], 0) / (names.length || 1));
  return Object.fromEntries(names.map((n) => {
    const d = centers[n].map((v, i) => v - mid[i]);
    const len = Math.hypot(...d);
    // A node sitting on the center has no direction; send it out along +Z (the axle axis in the stand-in).
    return [n, (len < 1e-6 ? [0, 0, factor] : d.map((v) => (v / len) * factor)) as Vec3];
  }));
}

/**
 * Explode by system first (each sys_ group moves out from the model center by `factor`), then by part inside its group.
 * A part with its own offset in `own` (from the model file) uses that, at half length when several systems are in view.
 */
export function explodeBySystem(centers: Record<string, Vec3>, systemOf: Record<string, string>, factor: number, own: Record<string, Vec3> = {}): Record<string, Vec3> {
  const groups: Record<string, Record<string, Vec3>> = {};
  for (const [n, c] of Object.entries(centers)) (groups[systemOf[n]] ??= {})[n] = c;
  const ids = Object.keys(groups);
  const mean = (cs: Vec3[]) => [0, 1, 2].map((i) => cs.reduce((s, c) => s + c[i], 0) / cs.length) as Vec3;
  const groupOff = explodeOffsets(Object.fromEntries(ids.map((id) => [id, mean(Object.values(groups[id]))])), factor);
  const many = ids.length > 1;
  return Object.fromEntries(ids.flatMap((id) => Object.entries(explodeOffsets(groups[id], many ? factor * 0.3 : factor))
    .map(([n, o]) => [n, (own[n]?.map((v) => v * (many ? 0.5 : 1)) ?? o).map((v, i) => v + groupOff[id][i]) as Vec3])));
}

/** Which way each layer of the whole car moves when it is exploded, in meters. X points forward, Y up. */
export const CAR_LAYERS = { body: [0, 2.1, 0], engine: [0, 0.65, 0], chassis: [0, 0, 0] } as const satisfies Record<string, Vec3>;
export type CarLayer = keyof typeof CAR_LAYERS;
/** How much of a part's own offset (from the model file) it keeps in the whole-car view, so each layer opens up a little without crowding the next. */
export const CAR_OWN = 0.35;
// Electrical and fuel parts run through the whole car, so these say which of them are bolted to the engine. The rest of them sit on the body, except the fuel tank, which hangs from the frame.
const ON_ENGINE = /^(standin_)?(spark_plugs|generator|starter(?!_relay)|distributor|coil|carb_v8|fuel_air_cleaner|fuel_pump|fuel_filter)/;
// The exhaust pipes and muffler hang under the car. Only the manifolds stay on the engine.
const UNDER_CAR = /^(standin_)?(engine_)?(muffler|exhaust_crossover|exhaust_pipe|tail_pipe)/;

/** Where a part goes when the whole car comes apart: the body comes off the frame, the engine lifts out of its bay, and the rolling chassis stays put. */
export function carLayer(node: string, system: string): CarLayer {
  const n = baseNode(node);
  switch (system) {
    case "body": return "body";
    case "cooling": return "engine";
    case "engine": return UNDER_CAR.test(n) ? "chassis" : "engine";
    case "electrical": return ON_ENGINE.test(n) ? "engine" : "body";
    case "fuel": return ON_ENGINE.test(n) ? "engine" : "chassis";
    default: return "chassis";
  }
}

/**
 * The whole car exploded: each layer (carLayer) moves as one piece by CAR_LAYERS, and each part also takes CAR_OWN of its own offset.
 * A part with no offset of its own stays where its layer puts it.
 */
export function explodeCar(nodes: string[], systemOf: Record<string, string>, own: Record<string, Vec3> = {}): Record<string, Vec3> {
  return Object.fromEntries(nodes.map((n) => {
    const layer = CAR_LAYERS[carLayer(n, systemOf[n])], o = own[n] ?? [0, 0, 0];
    return [n, layer.map((v, i) => v + o[i] * CAR_OWN) as Vec3];
  }));
}

/** Body panels and the cabin wrap everything. See-through mode fades them and lets taps reach the parts inside. */
export const isBody = (node: string) => /^standin_(body|cabin)_/.test(node);

/** What sits under the roof: the cabin, the steering wheel with its column and horn ring, and the instruments, lamps, radio and switches of the panel. */
export const inCabin = (node: string) => /^(standin_(cabin|steering_(wheel|column)|horn_ring)|speedometer_|radio_|(fuel|temp)_gauge|gauge_mounting_screw|(charge|oil_pressure|high_beam)_indicator_light|turn_indicator_light_|instrument_panel_lights|(ignition|clock|courtesy)_light|(ign|light|dimmer)_switch)/.test(node);

/** Node name without its suffixes: "brake_front_drum__rh" is the RH twin of "brake_front_drum", "coil__plastic" the plastic of "coil". */
export const baseNode = (node: string) => node.split("__")[0];

/** Part for a 3D node: explicit geometry_node wins, else a part whose id equals the node name or that lists it in more_nodes. When a whole unit points at the shape of one of its pieces, the piece keeps its own name. */
export function partForNode<P extends Pick<Part, "id" | "geometry_node" | "more_nodes">>(node: string, parts: P[]): P | undefined {
  const n = baseNode(node);
  const claims = parts.filter((p) => p.geometry_node === n);
  return claims.find((p) => p.id === n) ?? claims[0] ?? parts.find((p) => p.id === n || p.more_nodes?.includes(n));
}

/** First model (in the given order) whose node list holds the node. */
export function modelForNode<K extends string>(node: string, models: Record<K, { nodes: string[] }>): K | undefined {
  return (Object.keys(models) as K[]).find((k) => models[k].nodes.includes(node));
}

/** Group node names by the nearest ancestor named sys_<id>; nodes outside any system go under "other". */
export function groupBySystem(nodes: { name: string; ancestors: string[] }[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const { name, ancestors } of nodes) {
    const id = ancestors.find((a) => a.startsWith("sys_"))?.slice(4) ?? "other";
    (out[id] ??= []).push(name);
  }
  return out;
}

/** A twin and its materials share one piece: "drum__steel__rh" and "drum__rh" move together, apart from the LH "drum". */
export const pieceOf = (node: string) => baseNode(node) + (node.endsWith("__rh") ? "__rh" : "");

/**
 * Where a part goes when a service step takes it off: out along its own exploded offset when the model gives one,
 * else straight away from the middle of the car, so a head lifts up and out, an oil pan drops and a wheel comes off sideways.
 * The distance grows with the part, so a small one clears its neighbors and a big one does not fly off the screen.
 */
export function removalOffset(center: Vec3, carCenter: Vec3, radius: number, own?: Vec3): Vec3 {
  const dist = Math.min(0.9, Math.max(0.25, radius * 1.6));
  let d: number[] = own && Math.hypot(...own) > 1e-6 ? own : center.map((v, i) => v - carCenter[i]);
  if (Math.hypot(...d) < 1e-6) d = [0, 1, 0];
  const len = Math.hypot(...d);
  return d.map((v) => (v / len) * dist) as Vec3;
}

/**
 * Shapes that come off with a part's own shape: a wheel brings its tire and hubcap.
 * The carburetor and the fuel pump are drawn piece by piece, so the whole unit has no shape under its own name, only the pieces it is made of.
 */
export const MOVES_WITH: Record<string, string[]> = {
  standin_wheel_front: ["standin_tire_front", "standin_wheel_cover_front"],
  standin_wheel_rear: ["standin_tire_rear", "standin_wheel_cover_rear"],
  carburetor: [
    "carb_v8_throttle_body", "carb_v8_throttle_plates_shaft", "carb_v8_idle_needles", "carb_v8_spark_control_valve",
    "carb_v8_spark_control_valve_gasket", "carb_v8_throttle_body_gasket", "carb_v8_throttle_body_screws", "carb_v8_main_body", "carb_v8_main_jets",
    "carb_v8_drain_plugs", "carb_v8_power_valve", "carb_v8_power_valve_gasket", "carb_v8_nozzle_bars", "carb_v8_nozzle_bar_gaskets",
    "carb_v8_idle_tubes", "carb_v8_nozzle_bar_clamps", "carb_v8_pump_discharge_nozzle", "carb_v8_pump_discharge_needle", "carb_v8_accel_pump",
    "carb_v8_pump_check_ball", "carb_v8_throttle_kicker", "carb_v8_idle_speed_screw", "carb_v8_air_horn_gasket", "carb_v8_air_horn",
    "carb_v8_air_horn_screws", "carb_v8_choke_plate_shaft", "carb_v8_choke_lever", "carb_v8_choke_lever_plunger", "carb_v8_float",
    "carb_v8_float_lever_shaft", "carb_v8_needle_valve_seat", "carb_v8_needle_seat_gasket",
  ],
  fuel_pump_v8: [
    "fuel_pump_v8_body", "fuel_pump_v8_cover", "fuel_pump_v8_cover_screws", "fuel_pump_v8_diaphragm", "fuel_pump_v8_diaphragm_spring",
    "fuel_pump_v8_valves", "fuel_pump_v8_valve_plate_screws", "fuel_pump_v8_rocker_arm", "fuel_pump_v8_rocker_arm_spring",
    "fuel_pump_v8_rocker_arm_pin", "fuel_pump_v8_link_bushing", "fuel_pump_v8_sediment_bowl", "fuel_filter",
  ],
};
/** A node and whatever comes off with it. */
export const withCompanions = (nodes: string[]) => [...new Set(nodes.flatMap((n) => [n, ...(MOVES_WITH[n] ?? [])]))];
/** The part a shape travels with, out of the ones named: a tire with its wheel, a float with the whole carburetor. Without one it moves by itself. */
export const leaderOf = (node: string, named: string[]) => named.find((l) => MOVES_WITH[l]?.includes(node));

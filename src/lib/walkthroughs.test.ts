import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { loadDone, matchesWalkthrough, partIdsOf, saveDone, sharedLead, stepScene, walkthroughsForPart } from "./walkthroughs";
import { walkthroughErrors } from "../../scripts/data-checks";
import type { Assembly, Part, Walkthrough } from "./types";

const w = (over: Partial<Walkthrough> = {}): Walkthrough => ({
  id: "svc-test", title: "Test job", system_id: "brakes", summary: "Adjust things", applies_to: "All", difficulty: "easy",
  tools: [], supplies: [], source_ref: "owner:test",
  specs: [{ label: "Gap", value: "0.010 in", source_ref: "Ford 7098-54 p.151", confidence: "unverified" }],
  steps: [{ title: "One", text: "Do it", part_ids: ["a", "b"], spec_refs: [0] }, { title: "Two", text: "Again", part_ids: ["b", "c"] }],
  status: "published", ...over,
});

class Mem {
  m = new Map<string, string>();
  getItem = (k: string) => this.m.get(k) ?? null;
  setItem = (k: string, v: string) => void this.m.set(k, v);
  removeItem = (k: string) => void this.m.delete(k);
}

describe("walkthrough helpers", () => {
  it("lists parts in first-use order without repeats", () => {
    expect(partIdsOf(w())).toEqual(["a", "b", "c"]);
  });

  it("finds published walkthroughs by part", () => {
    expect(walkthroughsForPart([w(), w({ id: "d", status: "draft" })], "c").map((x) => x.id)).toEqual(["svc-test"]);
    expect(walkthroughsForPart([w()], "zzz")).toEqual([]);
  });

  it("matches every search word", () => {
    expect(matchesWalkthrough(w(), "test gap")).toBe(true);
    expect(matchesWalkthrough(w(), "test carburetor")).toBe(false);
    expect(matchesWalkthrough(w(), "  ")).toBe(true);
  });

  it("round-trips progress and clears it when empty", () => {
    const s = new Mem();
    saveDone("x", new Set([3, 1]), s);
    expect([...loadDone("x", s)]).toEqual([1, 3]);
    saveDone("x", new Set(), s);
    expect(s.m.size).toBe(0);
    s.setItem("crp-walkthrough-y", "not json");
    expect(loadDone("y", s).size).toBe(0);
  });
});

describe("walkthroughErrors", () => {
  const systems = new Set(["brakes"]), parts = new Set(["a", "b", "c"]);
  it("accepts a good walkthrough", () => expect(walkthroughErrors(w(), systems, parts)).toEqual([]));
  it("flags unknown parts, bad spec refs, unsourced specs and em dashes", () => {
    const bad = w({
      title: "Bad — job",
      specs: [{ label: "Gap", value: "x", source_ref: "", confidence: "maybe" as never }],
      steps: [{ title: "One", text: "t", part_ids: ["nope"], spec_refs: [4] }],
    });
    const errs = walkthroughErrors(bad, systems, parts).join("\n");
    expect(errs).toMatch(/unknown part nope/);
    expect(errs).toMatch(/spec_ref 4 out of range/);
    expect(errs).toMatch(/empty source_ref/);
    expect(errs).toMatch(/invalid confidence/);
    expect(errs).toMatch(/em dash/);
  });
});

describe("seeded walkthroughs", () => {
  it("are loaded and all pass the checks", () => {
    expect(vehicle.walkthroughs.length).toBeGreaterThan(0);
    const systems = new Set<string>(vehicle.systems.map((s) => s.id)), parts = new Set(vehicle.parts.map((p) => p.id));
    for (const x of vehicle.walkthroughs) expect(walkthroughErrors(x, systems, parts)).toEqual([]);
  });

  it("cite a source on every spec", () => {
    for (const x of vehicle.walkthroughs) for (const s of x.specs) expect(s.source_ref.trim()).not.toBe("");
  });
});

describe("3D walk-through scene", () => {
  const part = (id: string, geometry_node?: string): Part => ({ id, name: id.toUpperCase(), system_id: "fuel", ford_numbers: [], source_ref: "owner:test", confidence: "unverified", ...(geometry_node ? { geometry_node } : {}) });
  const parts = [part("carb", "standin_carb"), part("float"), part("cleaner"), part("pump"), part("lonely")];
  const asm: Assembly[] = [{ id: "asm_carb", name: "Carburetor", system_id: "fuel", part_ids: ["carb", "float"], source_ref: "owner:test", confidence: "unverified" }];
  const nodes = new Set(["standin_carb", "cleaner", "pump"]);
  const job = w({ steps: [
    { title: "Off", text: "", part_ids: ["cleaner", "carb"], removes: ["cleaner", "carb"] },
    { title: "Strip", text: "", part_ids: ["float", "lonely"] },
    { title: "Pump", text: "", part_ids: ["pump"] },
    { title: "On", text: "", part_ids: ["carb", "cleaner"], refits: ["carb"] },
  ] });

  it("highlights the step's own shapes and keeps removed parts off", () => {
    const s = stepScene(job, 0, parts, asm, nodes);
    expect(s.focus).toEqual(["cleaner", "standin_carb"]);
    expect(s.off.sort()).toEqual(["cleaner", "standin_carb"]);
    expect(s.removing).toEqual(["cleaner", "standin_carb"]);
    expect(stepScene(job, 2, parts, asm, nodes).off.sort()).toEqual(["cleaner", "standin_carb"]);
  });

  it("shows the assembly for a part with no shape, and lists parts with neither", () => {
    const s = stepScene(job, 1, parts, asm, nodes);
    expect(s.focus).toEqual([]);
    expect(s.via).toEqual([{ node: "standin_carb", label: "Carburetor" }]);
    expect(s.inside).toEqual(["FLOAT"]);
    expect(s.missing).toEqual(["LONELY"]);
  });

  it("brings refitted parts back and says which ones move", () => {
    const s = stepScene(job, 3, parts, asm, nodes);
    expect(s.off).toEqual(["cleaner"]);
    expect(s.refit).toEqual(["standin_carb"]);
    expect(s.context.sort()).toEqual(["cleaner", "pump", "standin_carb"]);
  });

  it("refuses removes that the step does not name", () => {
    const bad = w({ steps: [{ title: "x", text: "", part_ids: ["a"], removes: ["b"] }] });
    expect(walkthroughErrors(bad, new Set(["brakes"]), new Set(["a", "b"]))).toContain("svc-test step 1: removes b is not in part_ids");
  });
});

describe("3D walk-through stand-ins", () => {
  const part = (id: string, geometry_node?: string): Part => ({ id, name: id, system_id: "suspension", ford_numbers: [], source_ref: "owner:test", confidence: "unverified", ...(geometry_node ? { geometry_node } : {}) });
  const parts = [part("arm", "arm"), part("shim"), part("a", "a"), part("b", "b"), part("c", "c"), part("d", "d"), part("e", "e"), part("nut")];
  const asm: Assembly[] = [{ id: "asm_big", name: "Front suspension", system_id: "suspension", part_ids: ["a", "b", "c", "d", "e", "nut"], source_ref: "owner:test", confidence: "unverified" },
    { id: "asm_arm", name: "Upper arm", system_id: "suspension", part_ids: ["arm", "shim"], source_ref: "owner:test", confidence: "unverified" }];
  const nodes = new Set(["arm", "a", "b", "c", "d", "e"]);

  it("does not add stand-ins next to the step's own shapes", () => {
    const s = stepScene(w({ steps: [{ title: "x", text: "", part_ids: ["arm", "shim"] }] }), 0, parts, asm, nodes);
    expect(s.via).toEqual([]);
    expect(s.missing).toEqual(["shim"]);
  });

  it("does not light up a whole system for one fastener", () => {
    const s = stepScene(w({ steps: [{ title: "x", text: "", part_ids: ["nut"] }] }), 0, parts, asm, nodes);
    expect(s.via).toEqual([]);
    expect(s.missing).toEqual(["nut"]);
  });
});

describe("stand-in one level up", () => {
  const part = (id: string, name: string, geometry_node?: string): Part => ({ id, name, system_id: "fuel", ford_numbers: [], source_ref: "owner:test", confidence: "unverified", ...(geometry_node ? { geometry_node } : {}) });
  const parts = [part("carburetor", "Carburetor", "carburetor"), part("pump", "Fuel pump, 239 V8", "pump"), part("filter", "Fuel filter", "filter"), part("float", "Float"), part("bowl", "Bowl")];
  const asm: Assembly[] = [
    { id: "asm_supply", name: "Fuel pump to carburetor", system_id: "fuel", part_ids: ["carburetor", "pump", "filter"], source_ref: "owner:test", confidence: "unverified" },
    { id: "asm_carb", name: "Carburetor, 239 V8 (two-barrel)", system_id: "fuel", parent_id: "asm_supply", part_ids: ["float"], source_ref: "owner:test", confidence: "unverified" },
    { id: "asm_pump", name: "Fuel pump components, 239 V8", system_id: "fuel", parent_id: "asm_supply", part_ids: ["bowl"], source_ref: "owner:test", confidence: "unverified" },
  ];
  const nodes = new Set(["carburetor", "pump", "filter"]);
  const at = (id: string) => stepScene(w({ steps: [{ title: "x", text: "", part_ids: [id] }] }), 0, parts, asm, nodes).via;

  it("picks the shape named like the sub-assembly", () => {
    expect(at("float")).toEqual([{ node: "carburetor", label: "Carburetor, 239 V8 (two-barrel)" }]);
    expect(at("bowl")).toEqual([{ node: "pump", label: "Fuel pump components, 239 V8" }]);
    expect(sharedLead("Fuel pump, 239 V8", "Fuel pump components")).toBe(2);
  });
});

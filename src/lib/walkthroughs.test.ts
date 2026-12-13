import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { loadDone, matchesWalkthrough, partIdsOf, saveDone, walkthroughsForPart } from "./walkthroughs";
import { walkthroughErrors } from "../../scripts/data-checks";
import type { Walkthrough } from "./types";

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

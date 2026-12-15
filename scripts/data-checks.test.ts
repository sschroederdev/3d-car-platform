import { describe, expect, it } from "vitest";
import { SYSTEM_ID, UNSAFE_SVG, assemblyErrors, fordNumberIssues, partErrors, recordErrors } from "./data-checks";

describe("UNSAFE_SVG", () => {
  it.each(["<script>x</script>", '<rect onclick="x()"/>', "<g\nonload = 'x'>", '<a href="javascript:x">', "<foreignObject>"])("flags %s", (s) => {
    expect(UNSAFE_SVG.test(s)).toBe(true);
  });
  it("ignores attribute names that only contain on", () => {
    expect(UNSAFE_SVG.test('<text data-id="ign_on" font="x">on</text>')).toBe(false);
  });
});

describe("SYSTEM_ID", () => {
  it.each(["electrical", "front_brakes", "a-1"])("accepts %s", (id) => expect(SYSTEM_ID.test(id)).toBe(true));
  it.each(["../x", "a/b", "Brakes", "", "a.b"])("rejects %s", (id) => expect(SYSTEM_ID.test(id)).toBe(false));
});

describe("recordErrors", () => {
  it("accepts a sourced record", () => {
    expect(recordErrors({ id: "a", source_ref: "MP0114 p3", confidence: "factory" }, true)).toEqual([]);
  });
  it("flags empty or missing source_ref", () => {
    expect(recordErrors({ id: "a", source_ref: "  ", confidence: "factory" }, true)).toEqual(["a: empty source_ref"]);
    expect(recordErrors({ id: "a" }, false)).toEqual(["a: empty source_ref"]);
  });
  it("flags placeholders", () => {
    expect(recordErrors({ id: "a", source_ref: "PLACEHOLDER", confidence: "unverified" }, true)).toEqual(["a: placeholder source_ref"]);
  });
  it("flags invalid confidence only where required", () => {
    expect(recordErrors({ id: "a", source_ref: "x", confidence: "sure" }, true)).toEqual(['a: invalid confidence "sure"']);
    expect(recordErrors({ id: "a", source_ref: "x" }, false)).toEqual([]);
  });
});

describe("fordNumberIssues", () => {
  it("accepts service numbers", () => {
    expect(fordNumberIssues("a", ["B4A-2078", "8A-1216-A", "2127", "353577-S"])).toEqual({ errors: [], warnings: [] });
  });
  it("rejects vendor suffixes", () => {
    expect(fordNumberIssues("a", ["FAA-11654-R"]).errors).toEqual(["a: ford number FAA-11654-R has vendor suffix -R; move it to notes"]);
    expect(fordNumberIssues("a", ["8A-2001-KT"]).errors).toHaveLength(1);
  });
  it("only warns on unresearched forms", () => {
    expect(fordNumberIssues("a", ["58-3571", "8A-2001-154-K"])).toEqual({ errors: [], warnings: ["a: ford number 58-3571 not in a researched form", "a: ford number 8A-2001-154-K not in a researched form"] });
  });
});

describe("assemblyErrors", () => {
  const a = (id: string, part_ids: string[], parent_id?: string, system_id = "brakes") => ({ id, system_id, parent_id, part_ids, source_ref: "x", confidence: "unverified" });
  const sys = new Set(["brakes"]), parts = new Set(["p1", "p2"]);

  it("accepts a valid tree", () => {
    expect(assemblyErrors([a("top", ["p1"]), a("sub", ["p2"], "top")], sys, parts)).toEqual([]);
  });

  it("flags unknown parts, systems and parents, loops, and a part in two assemblies", () => {
    expect(assemblyErrors([a("x", ["nope"], undefined, "zzz"), a("y", [], "gone")], sys, parts)).toEqual(["x: unknown system zzz", "x: unknown part nope", "y: unknown parent gone"]);
    expect(assemblyErrors([a("l1", [], "l2"), a("l2", [], "l1")], sys, parts)).toEqual(["l1: parent loop through l1", "l2: parent loop through l2"]);
    expect(assemblyErrors([a("x", ["p1"]), a("y", ["p1"])], sys, parts)).toEqual(["p1: in both x and y"]);
  });
});

describe("partErrors", () => {
  const spec = (label: string, value: string, source_ref = "Ford 7098-54 p.155 (scan PDF p.50)", confidence = "unverified") => ({ label, value, source_ref, confidence });

  it("accepts a part with sourced specs, or none", () => {
    expect(partErrors({ id: "p", specs: [spec("Torque", "65-75 lb-ft"), spec("Torque", "55 lb-ft first pass")] })).toEqual([]);
    expect(partErrors({ id: "p" })).toEqual([]);
  });

  it("rejects specs with no label, value, source or confidence", () => {
    expect(partErrors({ id: "p", specs: [spec("", "1", "", "maybe")] })).toEqual([
      "p spec 0 (): empty label",
      "p spec 0 (): empty source_ref",
      'p spec 0 (): invalid confidence "maybe"',
    ]);
    expect(partErrors({ id: "p", specs: [spec("Gap", " ")] })).toEqual(["p spec 0 (Gap): empty value"]);
    expect(partErrors({ id: "p", specs: "x" })).toEqual(["p: specs must be a list"]);
  });

  it("rejects the same spec twice and em dashes", () => {
    expect(partErrors({ id: "p", specs: [spec("Gap", "0.015 in"), spec("Gap", "0.015 in")] })).toEqual(["p spec 1 (Gap): duplicate spec"]);
    expect(partErrors({ id: "p", specs: [spec("Gap", "0.015 in \u2014 new")] })).toEqual(["p: em dash in text"]);
  });
});

describe("assembly quantities", () => {
  const sys = new Set(["engine"]);
  const parts = new Set(["bolt", "head"]);
  const q = (part_id: string, qty: unknown) => ({ part_id, qty, source_ref: "Ford 7098-54 p.155 (scan PDF p.50)", confidence: "unverified" });
  const a = (quantities: unknown) => ({ id: "heads", system_id: "engine", part_ids: ["bolt", "head"], quantities, source_ref: "s", confidence: "unverified" });

  it("accepts whole counts for parts the assembly holds", () => {
    expect(assemblyErrors([a([q("bolt", 10), q("head", 2)])], sys, parts)).toEqual([]);
  });

  it("rejects counts for other parts, bad numbers and repeats", () => {
    expect(assemblyErrors([a([q("nut", 4)])], sys, parts)).toEqual(["heads: quantity for nut, which is not in its part_ids"]);
    expect(assemblyErrors([a([q("bolt", 0), q("head", 1.5)])], sys, parts)).toEqual([
      "heads: quantity for bolt must be a whole number of at least 1",
      "heads: quantity for head must be a whole number of at least 1",
    ]);
    expect(assemblyErrors([a([q("bolt", 10), q("bolt", 10)])], sys, parts)).toEqual(["heads: two quantities for bolt"]);
    expect(assemblyErrors([a({})], sys, parts)).toEqual(["heads: quantities must be a list"]);
  });
});

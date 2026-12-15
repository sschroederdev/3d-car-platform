import { describe, expect, it } from "vitest";
import { SYSTEM_ID, UNSAFE_SVG, assemblyErrors, fordNumberIssues, recordErrors } from "./data-checks";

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

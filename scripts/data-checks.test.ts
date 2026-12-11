import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SYSTEM_ID, UNSAFE_SVG, fordNumberIssues, recordErrors } from "./data-checks";

describe("UNSAFE_SVG", () => {
  it("passes the committed diagram", () => {
    expect(UNSAFE_SVG.test(readFileSync("public/diagrams/1954-ford.svg", "utf8"))).toBe(false);
  });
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

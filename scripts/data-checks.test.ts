import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SYSTEM_ID, UNSAFE_SVG, recordErrors } from "./data-checks";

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

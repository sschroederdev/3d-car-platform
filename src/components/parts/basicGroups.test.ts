import { describe, expect, it } from "vitest";
import type { Part } from "../../lib/types";
import { basicOf, basicValue, groupOf, groupParts, matches } from "./basicGroups";

const part = (id: string, ford_numbers: string[] = [], extra: Partial<Part> = {}): Part =>
  ({ id, name: id.replace(/_/g, " "), system_id: "brakes", ford_numbers, source_ref: "test", confidence: "unverified", ...extra });

describe("basicOf", () => {
  it.each([
    [["8A-2035"], "2035"],
    [["8A-2001-154-K"], "2001"],
    [["8A-2A094"], "2A094"],
    [["AD-2061"], "2061"],
    [["2127"], "2127"],
    [["2150-R"], "2150"],
    [["B4A-2002-AK"], "2002"],
    [["353577-S"], undefined],
    [[], undefined],
  ])("%j -> %s", (nums, basic) => expect(basicOf(part("x", nums))).toBe(basic));

  it("prefers basic_number", () => expect(basicOf(part("x", ["8A-2035"], { basic_number: "1102" }))).toBe("1102"));
});

describe("groupOf", () => {
  it.each([
    ["2035", 2000], ["2A094", 2000], ["1193", 1000], ["1500", 1500], ["10505", 10000], ["19999", 19000],
  ])("%s -> %i", (b, min) => expect(groupOf(b)?.min).toBe(min));
  it.each(["999", "20000", "abc", undefined])("%s -> none", (b) => expect(groupOf(b)).toBeUndefined());
  it("parses digit-letter basics", () => expect(basicValue("14A005")).toBe(14000));
});

describe("groupParts", () => {
  it("orders by range and puts unknown last", () => {
    const g = groupParts([part("a"), part("hose", ["B4A-2078"]), part("bearing", ["8A-1201-B"])]);
    expect(g.map((x) => [x.key, x.parts.map((p) => p.id)])).toEqual([["1000", ["bearing"]], ["2000", ["hose"]], ["none", ["a"]]]);
  });
  it("returns nothing for no parts", () => expect(groupParts([])).toEqual([]));
});

describe("matches", () => {
  const p = part("wheel_cyl_rh", ["AD-2061"], { name: "Front wheel cylinder RH" });
  it.each([["", true], ["CYLINDER", true], ["ad-2061", true], ["wheel_cyl", true], ["drum", false]])(
    "%s -> %s", (q, ok) => expect(matches(p, q)).toBe(ok));
});

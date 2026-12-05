import { describe, expect, it } from "vitest";
import type { Part } from "../../lib/types";
import { basicOf, groupParts, matches } from "./basicGroups";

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

describe("groupParts", () => {
  it("orders by range and puts unknown last", () => {
    const g = groupParts([part("a"), part("hose", ["B4A-2078"]), part("bearing", ["8A-1201-B"])]);
    expect(g.map((x) => [x.key, x.parts.map((p) => p.id)])).toEqual([["1000s", ["bearing"]], ["2000s", ["hose"]], ["none", ["a"]]]);
  });
  it("returns nothing for no parts", () => expect(groupParts([])).toEqual([]));
});

describe("matches", () => {
  const p = part("wheel_cyl_rh", ["AD-2061"], { name: "Front wheel cylinder RH" });
  it.each([["", true], ["CYLINDER", true], ["ad-2061", true], ["wheel_cyl", true], ["drum", false]])(
    "%s -> %s", (q, ok) => expect(matches(p, q)).toBe(ok));
});

describe("matches by Ford part number", () => {
  const hose = part("brake_front_hose", ["B4A-2078"], { basic_number: "2078" });
  const shoe = part("brake_front_shoe_primary", ["8A-2001"], { basic_number: "2001" });
  const cyl = part("wheel_cyl", ["8A-2061"]);
  it.each([
    ["B4A-2078", hose, true],
    ["2078", hose, true],
    ["b4a-2078-a", hose, true],
    ["8A-2078", hose, true],
    ["8A-2001-154-K", shoe, true],
    ["8A-2001-154-K", hose, false],
    ["2061-R", cyl, true],
    ["2061", shoe, false],
    ["207", hose, true], // text match on a fragment still works
    ["353577-S", hose, false],
  ])("%s -> %s %s", (q, p, ok) => expect(matches(p, q), p.id).toBe(ok));
});

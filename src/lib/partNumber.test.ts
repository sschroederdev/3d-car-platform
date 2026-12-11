import { describe, expect, it } from "vitest";
import { basicGroup, decodePrefix, parsePartNumber, sources } from "./partNumber";

const pick = (s: string) => {
  const p = parsePartNumber(s);
  return p && { prefix: p.prefix, basic: p.basic, suffix: p.suffix, vendorSuffix: p.vendorSuffix };
};

describe("parsePartNumber", () => {
  it.each([
    ["B4A-2078", { prefix: "B4A", basic: "2078", suffix: null, vendorSuffix: null }],
    ["8A-2035", { prefix: "8A", basic: "2035", suffix: null, vendorSuffix: null }],
    ["8A-2A094", { prefix: "8A", basic: "2A094", suffix: null, vendorSuffix: null }],
    ["8A-2814-B", { prefix: "8A", basic: "2814", suffix: "B", vendorSuffix: null }],
    ["8A-1216-A", { prefix: "8A", basic: "1216", suffix: "A", vendorSuffix: null }],
    ["AD-2061", { prefix: "AD", basic: "2061", suffix: null, vendorSuffix: null }],
    ["AB-2062", { prefix: "AB", basic: "2062", suffix: null, vendorSuffix: null }],
    ["51A-2078", { prefix: "51A", basic: "2078", suffix: null, vendorSuffix: null }],
    ["1A-2001", { prefix: "1A", basic: "2001", suffix: null, vendorSuffix: null }],
    ["B2A-2001-AB", { prefix: "B2A", basic: "2001", suffix: "AB", vendorSuffix: null }],
    ["68-3571", { prefix: "68", basic: "3571", suffix: null, vendorSuffix: null }],
    ["48-3332", { prefix: "48", basic: "3332", suffix: null, vendorSuffix: null }],
    ["B-3517-K", { prefix: "B", basic: "3517", suffix: null, vendorSuffix: "K" }],
    ["A-3571-A", { prefix: "A", basic: "3571", suffix: "A", vendorSuffix: null }],
    ["2127", { prefix: null, basic: "2127", suffix: null, vendorSuffix: null }],
    ["2A094", { prefix: null, basic: "2A094", suffix: null, vendorSuffix: null }],
    ["2150-R", { prefix: null, basic: "2150", suffix: null, vendorSuffix: "R" }],
    ["1102-RK", { prefix: null, basic: "1102", suffix: null, vendorSuffix: "RK" }],
    ["B4A-1193-R", { prefix: "B4A", basic: "1193", suffix: null, vendorSuffix: "R" }],
    ["B4A-2002-AK", { prefix: "B4A", basic: "2002", suffix: "A", vendorSuffix: "K" }],
    ["8A-2001-KT", { prefix: "8A", basic: "2001", suffix: null, vendorSuffix: "KT" }],
    ["8A-2001-B-K", { prefix: "8A", basic: "2001", suffix: "B", vendorSuffix: "K" }],
    [" b4a-2078 ", { prefix: "B4A", basic: "2078", suffix: null, vendorSuffix: null }],
  ])("%s", (input, expected) => {
    expect(pick(input)).toEqual(expected);
  });

  it("parses hardware S numbers", () => {
    expect(parsePartNumber("353577-S")).toMatchObject({ basic: "353577", hardware: true, prefix: null });
  });

  it("flags body-style-coded numbers", () => {
    expect(parsePartNumber("B8A-6304290")).toMatchObject({ prefix: "B8A", basic: "6304290", bodyStyleCoded: true });
    expect(parsePartNumber("B4A-2078")?.bodyStyleCoded).toBe(false);
  });

  it.each([
    "",
    "   ",
    "hello",
    "B4A",
    "B4A-",
    "-2078",
    "B4A--2078",
    "B4A-20X78",
    "8A-2001-I",
    "8A-2001-AI",
    "8A-2001-K-B",
    "8A-2001-A-B",
    "8A-2001-154-K",
    "B4A-2078-ABC",
    "123456",
    "B4A-2078-B-K-R",
    "353577-T",
    "58-3571",
    "C-3517",
  ])("rejects %j", (input) => {
    expect(parsePartNumber(input)).toBeNull();
  });
});

describe("decodePrefix", () => {
  it.each([
    ["B4A", { line: "Ford car", year: 1954 }],
    ["B2A", { line: "Ford car", year: 1952 }],
    ["B5A", { line: "Ford car", year: 1955 }],
    ["B4M", { line: "Mercury", year: 1954 }],
    ["8A", { line: "Ford car", year: 1949 }],
    ["1A", { line: "Ford car", year: 1951 }],
  ])("%s", (p, expected) => {
    expect(decodePrefix(p)).toEqual({ ...expected, source: sources.structure });
  });

  it.each([
    ["68", 1936],
    ["48", 1935],
    ["B", 1932],
    ["91A", 1939],
    ["89A", 1948],
  ])("early %s", (p, year) => {
    expect(decodePrefix(p)).toEqual({ line: "Ford", year, source: sources.earlyPrefixes });
  });

  it.each(["51A", "AB", "AD", "APK", "B4AB", "0A", "C4A", "T", ""])("unknown: %j", (p) => {
    expect(decodePrefix(p)).toEqual({ line: "unknown", year: null, source: null });
  });
});

describe("basicGroup", () => {
  it.each([
    ["1102", "1000s", "wheels, hubs, drums"],
    ["1508", "1500s", "tires"],
    ["2078", "2000s", "brakes"],
    ["2A094", "2000s", "brakes"],
    ["3000", "3000s", "front axle, front suspension, steering"],
    ["6015", "6000s", "engine"],
    ["10505", "10000s", "generator, regulator, battery, instruments"],
    ["14A123", "14000s", "wiring"],
    ["19999", "19000s", "radio, accessories"],
  ])("%s", (b, range, area) => {
    expect(basicGroup(b)).toEqual({ range, area, source: sources.groups });
  });

  it.each(["260", "999", "20000", "6304290", "1A123", "abc", ""])("null for %j", (b) => {
    expect(basicGroup(b)).toBeNull();
  });
});

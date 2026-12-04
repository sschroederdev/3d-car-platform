import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { merge, parseCsv, parseRows, toJson, validateRow } from "./import-csv";

describe("parseCsv", () => {
  it("handles quotes, escaped quotes, commas and newlines in quotes, CRLF, BOM", () => {
    expect(parseCsv('﻿a,b\r\n"x, y","say ""hi""\nthere"\r\n')).toEqual([["a", "b"], ["x, y", 'say "hi"\nthere']]);
  });
  it("keeps empty cells, drops blank rows, no trailing newline needed", () => {
    expect(parseCsv("a,,c\n\n,,\n1,2,")).toEqual([["a", "", "c"], ["1", "2", ""]]);
  });
  it("rejects malformed quotes", () => {
    expect(() => parseCsv('"abc')).toThrow(/unterminated/);
    expect(() => parseCsv('"ab"c,d')).toThrow(/after closing quote/);
  });
});

const conn = (o: Record<string, string>) =>
  validateRow("connections", { id: "w1", kind: "wire", from: "a:x", to: "b", source_ref: "p.1", confidence: "factory", ...o }, "electrical");

describe("validateRow", () => {
  it("builds a part with arrays and default system", () => {
    const r = validateRow("parts", { id: "horn", name: "Horn", ford_numbers: "B4A-13800-A; 13800", pins: "", source_ref: "1949-59 Parts Book p.123", confidence: "factory" }, "electrical");
    expect(r).toEqual({ value: { id: "horn", name: "Horn", system_id: "electrical", ford_numbers: ["B4A-13800-A", "13800"], source_ref: "1949-59 Parts Book p.123", confidence: "factory" }, errors: [] });
  });
  it("flags missing required fields, bad confidence, wrong system", () => {
    expect(validateRow("parts", { id: "x", system_id: "brakes", confidence: "maybe" }, "electrical").errors).toEqual([
      "name is required", "source_ref is required", 'confidence "maybe" must be one of factory, verified, unverified',
      'system_id "brakes" does not match target system "electrical"',
    ]);
  });
  it("accepts a wire and parses gauge", () => {
    expect(conn({ base_color: "RD", gauge: "14" }).value).toMatchObject({ base_color: "RD", gauge: 14 });
  });
  it("rejects unknown kind, bad endpoint, bad color and gauge", () => {
    expect(conn({ kind: "rope" }).errors[0]).toMatch(/kind "rope"/);
    expect(conn({ from: "a:b:c" }).errors[0]).toMatch(/from "a:b:c"/);
    expect(conn({ to: "has space" }).errors[0]).toMatch(/to "has space"/);
    expect(conn({ base_color: "red" }).errors[0]).toMatch(/base_color/);
    expect(conn({ gauge: "-2" }).errors[0]).toMatch(/gauge/);
  });
  it("rejects wire-only fields on other kinds", () => {
    expect(conn({ kind: "hose", base_color: "BK" }).errors).toEqual(['base_color is only allowed on kind "wire"']);
  });
});

describe("parseRows", () => {
  it("numbers errors by spreadsheet row and catches duplicates", () => {
    const csv = "id,kind,from,to,group_id,base_color,tracer_color,gauge,source_ref,confidence\nw1,wire,a,b,,,,,p1,factory\nw1,wire,a,b,,,,,,factory\n";
    expect(parseRows("connections", csv, "electrical").errors).toEqual(["row 3: source_ref is required", 'row 3: duplicate id "w1"']);
  });
  it("rejects missing and unknown columns", () => {
    expect(parseRows("connections", "id,colour\n", "electrical").errors).toContain('header: unknown column "colour"');
  });
  it("accepts the shipped templates", () => {
    expect(parseRows("parts", readFileSync("templates/parts.csv", "utf8"), "electrical")).toMatchObject({ errors: [], rows: { length: 2 } });
    expect(parseRows("connections", readFileSync("templates/connections.csv", "utf8"), "electrical")).toMatchObject({ errors: [], rows: { length: 2 } });
  });
});

describe("merge and toJson", () => {
  it("updates by id, adds, keeps the rest, sorts numerically", () => {
    const m = merge([{ id: "w10", v: 1 }, { id: "w2", v: 1 }], [{ id: "w2", v: 2 }, { id: "w1", v: 2 }]);
    expect(m).toEqual([{ id: "w1", v: 2 }, { id: "w2", v: 2 }, { id: "w10", v: 1 }]);
  });
  it("matches the hand-written file style", () => {
    expect(toJson([{ id: "a", pins: ["x", "y"], gauge: 14 }])).toBe('[\n  { "id": "a", "pins": ["x", "y"], "gauge": 14 }\n]\n');
  });
});

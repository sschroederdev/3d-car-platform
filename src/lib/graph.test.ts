import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { buildIndex, highlightConnection, highlightGroup, highlightPart } from "./graph";
import { search } from "./search";

// Made-up circuits that only exercise the graph walk. Not 1954 wiring.
const src = { source_ref: "test", confidence: "unverified" as const };
const part = (id: string, type?: string) => ({ id, name: id, system_id: "electrical" as const, type, ford_numbers: [], pins: ["a"], ...src });
const wire = (id: string, from: string, to: string, group_id: string) => ({ id, kind: "wire" as const, from: `${from}:a`, to: `${to}:a`, group_id, ...src });
const sample = {
  ...vehicle,
  parts: [part("feed"), part("switch"), part("splice", "splice"), part("lamp_l"), part("lamp_r"), part("coil")],
  connections: [wire("w1", "feed", "switch", "lamps"), wire("w2", "switch", "splice", "lamps"), wire("w3", "splice", "lamp_l", "lamps"), wire("w4", "splice", "lamp_r", "lamps"), wire("w5", "feed", "coil", "ignition")],
};
const idx = buildIndex(sample);

describe("highlight", () => {
  it("continues through splices to both lamps", () => {
    const h = highlightPart(idx, "switch");
    expect([...h.parts].sort()).toEqual(["feed", "lamp_l", "lamp_r", "splice", "switch"]);
    expect(h.connections).toContain("w4");
  });

  it("stops at real components", () => {
    const h = highlightPart(idx, "lamp_l");
    expect(h.parts).toContain("splice");
    expect(h.parts).toContain("switch");
    expect(h.connections).not.toContain("w1"); // beyond the switch
  });

  it("a wire highlights its circuit", () => {
    const h = highlightConnection(sample, "w3");
    expect([...h.connections].sort()).toEqual(["w1", "w2", "w3", "w4"]);
  });

  it("a group highlights its connections and their parts", () => {
    const h = highlightGroup(sample, "ignition");
    expect([...h.connections]).toEqual(["w5"]);
    expect([...h.parts].sort()).toEqual(["coil", "feed"]);
  });

  it("traverses any connection kind, and pinless parts", () => {
    const v = {
      ...vehicle,
      parts: [
        { id: "mc", name: "m", system_id: "brakes" as const, ford_numbers: [], source_ref: "t", confidence: "unverified" as const },
        { id: "tee", name: "t", system_id: "brakes" as const, type: "connector", ford_numbers: [], source_ref: "t", confidence: "unverified" as const },
        { id: "cyl", name: "c", system_id: "brakes" as const, ford_numbers: [], source_ref: "t", confidence: "unverified" as const },
      ],
      connections: [
        { id: "l1", kind: "brake_line" as const, from: "mc", to: "tee", source_ref: "t", confidence: "unverified" as const },
        { id: "l2", kind: "brake_line" as const, from: "tee", to: "cyl", source_ref: "t", confidence: "unverified" as const },
      ],
    };
    expect([...highlightPart(buildIndex(v), "mc").parts].sort()).toEqual(["cyl", "mc", "tee"]);
    expect([...highlightConnection(v, "l1").parts].sort()).toEqual(["mc", "tee"]);
  });
});

describe("search", () => {
  it("finds a wire by spoken color", () => {
    // Fixture: production electrical wires carry no colors until traced from the diagram.
    const v = {
      ...vehicle,
      connections: [
        { id: "a", kind: "wire" as const, from: "x", to: "y", base_color: "BK" as const, tracer_color: "GN" as const, source_ref: "t", confidence: "unverified" as const },
        { id: "b", kind: "wire" as const, from: "x", to: "y", base_color: "BK" as const, source_ref: "t", confidence: "unverified" as const },
      ],
    };
    expect(search(v, "black with green tracer").map((h) => h.id)).toEqual(["a"]);
  });
  it("finds a part by name", () => {
    expect(search(vehicle, "tail lamp").map((h) => h.id)).toEqual(["tail_l", "tail_r", "taillamps"]);
  });
});

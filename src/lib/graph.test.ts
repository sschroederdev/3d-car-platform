import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { buildIndex, highlightConnection, highlightGroup, highlightPart } from "./graph";
import { search } from "./search";

const idx = buildIndex(vehicle);

describe("highlight", () => {
  it("continues through splices to both tail lamps", () => {
    const h = highlightPart(idx, "light_switch");
    expect(h.parts).toContain("splice_rear");
    expect(h.parts).toContain("tail_l");
    expect(h.parts).toContain("tail_r");
    expect(h.connections).toContain("w14");
  });

  it("stops at real components", () => {
    const h = highlightPart(idx, "tail_l");
    expect(h.parts).toContain("splice_rear");
    expect(h.parts).toContain("light_switch");
    expect(h.connections).not.toContain("w11"); // beyond the switch
  });

  it("a wire highlights its circuit", () => {
    const h = highlightConnection(vehicle, "w10");
    expect([...h.connections].sort()).toEqual(["w10", "w8", "w9"]);
  });

  it("a group highlights its connections and their parts", () => {
    const h = highlightGroup(vehicle, "charging");
    expect([...h.connections].sort()).toEqual(["w5", "w6", "w7"]);
    expect([...h.parts].sort()).toEqual(["generator", "regulator", "starter_relay"]);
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

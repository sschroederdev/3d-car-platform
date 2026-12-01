import { describe, expect, it } from "vitest";
import { vehicle } from "../data";
import { buildIndex, highlightComponent, highlightWire } from "./graph";
import { search } from "./search";

const idx = buildIndex(vehicle);

describe("highlight", () => {
  it("continues through splices to both tail lamps", () => {
    const h = highlightComponent(idx, "light_switch");
    expect(h.components).toContain("splice_rear");
    expect(h.components).toContain("tail_l");
    expect(h.components).toContain("tail_r");
    expect(h.wires).toContain("w14");
  });

  it("stops at real components", () => {
    const h = highlightComponent(idx, "tail_l");
    expect(h.components).toContain("splice_rear");
    expect(h.components).toContain("light_switch");
    expect(h.wires).not.toContain("w11"); // beyond the switch
  });

  it("a wire highlights its circuit", () => {
    const h = highlightWire(vehicle, "w10");
    expect([...h.wires].sort()).toEqual(["w10", "w8", "w9"]);
  });
});

describe("search", () => {
  it("finds a wire by spoken color", () => {
    const ids = search(vehicle, "black with green tracer").map((h) => h.id);
    expect(ids).toEqual(["w9"]);
  });
  it("finds a component by name", () => {
    expect(search(vehicle, "tail lamp").map((h) => h.id)).toEqual(["tail_l", "tail_r", "taillamps"]);
  });
});

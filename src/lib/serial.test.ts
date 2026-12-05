import { describe, expect, it } from "vitest";
import { decodeSerial, sources } from "./serial";

describe("decodeSerial", () => {
  it("decodes a V8 Skyliner from Dearborn", () => {
    const s = decodeSerial("U4FF123456")!;
    expect(s.engine).toEqual({ code: "U", value: "239 V8", certainty: "sourced", source: sources.engineYear });
    expect(s.year).toMatchObject({ value: "1954", certainty: "sourced" });
    expect(s.plant).toMatchObject({ code: "F", value: "Dearborn", certainty: "sourced" });
    expect(s.body).toMatchObject({ code: "F", value: "Crestline Skyliner (60F)", certainty: "sourced" });
    expect(s.sequence).toMatchObject({ value: "123456", certainty: "sourced" });
  });

  it("decodes six, Kansas City, convertible; normalizes case and separators", () => {
    const s = decodeSerial(" a4kc-100 ")!;
    expect(s.raw).toBe("A4KC100");
    expect(s.engine.value).toBe("223 six");
    expect(s.plant.value).toBe("Kansas City");
    expect(s.body.value).toBe("Crestline Sunliner convertible (76B)");
    expect(s.sequence.value).toBe("100");
  });

  it("decodes G as Chicago in position 3 and Mainline/Customline in position 4", () => {
    const s = decodeSerial("U4GG5")!;
    expect(s.plant).toMatchObject({ value: "Chicago", certainty: "sourced", source: sources.engineYearAlt });
    expect(s.body).toMatchObject({ certainty: "sourced" });
    expect(s.body.value).toMatch(/^Mainline or Customline/);
    expect(s.body.source).toMatch(/^https:\/\//);
  });

  it("decodes the Crestline Victoria and Fordor letters", () => {
    expect(decodeSerial("U4BV113769")!.body.value).toBe("Crestline Victoria hardtop (60B)");
    expect(decodeSerial("U4BT148933")!.plant.value).toBe("Buffalo");
    expect(decodeSerial("U4BT148933")!.body.value).toBe("Crestline Fordor sedan (73C)");
  });

  it("marks unsourced letters unknown instead of guessing", () => {
    const s = decodeSerial("B4HR1")!; // H is truck-only; R (Ranch Wagon) meaning is unconfirmed
    for (const f of [s.engine, s.plant, s.body]) {
      expect(f).toMatchObject({ value: null, certainty: "unknown", source: null });
    }
    expect(s.engine.code).toBe("B");
    expect(s.plant.code).toBe("H");
  });

  it.each(["", "U5FF1", "U4FF", "U4F1", "44FF1", "U4FF12A", "hello"])("null for %j", (x) => {
    expect(decodeSerial(x)).toBeNull();
  });
});

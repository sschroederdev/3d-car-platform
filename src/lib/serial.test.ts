import { describe, expect, it } from "vitest";
import { decodeSerial, sources } from "./serial";

describe("decodeSerial", () => {
  it("decodes a V8 Skyliner from Dearborn", () => {
    const s = decodeSerial("U4FF123456")!;
    expect(s.engine).toEqual({ code: "U", value: "239 V8", certainty: "sourced", source: sources.engineYear });
    expect(s.year).toMatchObject({ value: "1954", certainty: "sourced" });
    expect(s.plant).toMatchObject({ code: "F", value: "Dearborn", certainty: "sourced" });
    expect(s.body).toMatchObject({ code: "F", value: "Skyliner", certainty: "sourced" });
    expect(s.sequence).toMatchObject({ value: "123456", certainty: "sourced" });
  });

  it("decodes six, Kansas City, convertible; normalizes case and separators", () => {
    const s = decodeSerial(" a4kc-100 ")!;
    expect(s.raw).toBe("A4KC100");
    expect(s.engine.value).toBe("223 six");
    expect(s.plant.value).toBe("Kansas City");
    expect(s.body.value).toBe("convertible");
    expect(s.sequence.value).toBe("100");
  });

  it("surfaces the conflicting G body readings as uncertain", () => {
    const s = decodeSerial("U4GG5")!;
    expect(s.plant).toMatchObject({ value: "Chicago", certainty: "sourced" });
    expect(s.body.certainty).toBe("uncertain");
    expect(s.body.value).toBeNull();
    expect(s.body.readings).toHaveLength(2);
  });

  it("marks unsourced letters unknown instead of guessing", () => {
    const s = decodeSerial("B4RX1")!;
    for (const f of [s.engine, s.plant, s.body]) {
      expect(f).toMatchObject({ value: null, certainty: "unknown", source: null });
    }
    expect(s.engine.code).toBe("B");
    expect(s.plant.code).toBe("R");
  });

  it.each(["", "U5FF1", "U4FF", "U4F1", "44FF1", "U4FF12A", "hello"])("null for %j", (x) => {
    expect(decodeSerial(x)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import {
  decodeAxleTag, decodeBodyType, decodeCarburetor, decodeCastingDate, decodeCastingNumber, decodeDistributor,
  decodeEnginePlant, decodePaint, decodeProductionDate, decodeTransmission, decodeTrim, expectedAxleRatios, sources,
} from "./codes";

describe("warranty plate", () => {
  it("decodes the Crestline body numbers", () => {
    expect(decodeBodyType("76b")![0]).toMatchObject({ value: "Crestline Sunliner convertible", certainty: "sourced", source: sources.plate76B });
    expect(decodeBodyType("60F")![0].value).toBe("Crestline Skyliner");
    expect(decodeBodyType("60 B")![0].value).toBe("Crestline Victoria hardtop");
  });

  it("keeps an unsourced body number as unknown", () => {
    expect(decodeBodyType("70A")![0]).toMatchObject({ code: "70A", value: null, certainty: "unknown", source: null });
    expect(decodeBodyType("7B")).toBeNull();
  });

  it("decodes single and two-tone paint, flagging the unconfirmed order", () => {
    expect(decodePaint("R")).toEqual([{ label: "Paint", code: "R", value: "Torch Red", certainty: "sourced", source: sources.plate76B }]);
    const two = decodePaint("GM")!;
    expect(two.map((f) => f.value)).toEqual(["Killarney Green", "Sandstone White"]);
    expect(two[0].note).toMatch(/not confirmed/);
    expect(decodePaint("Q")![0].certainty).toBe("unknown");
    expect(decodePaint("ABC")).toBeNull();
  });

  it("notes that trim names come from one dealer", () => {
    expect(decodeTrim("AE")![0]).toMatchObject({ value: "Red and white vinyl", note: expect.stringMatching(/one dealer/) });
  });

  it("decodes production dates; months seen on plates are sourced, others follow Ford's letters", () => {
    const d = decodeProductionDate("13HDP470A")!;
    expect(d[0].value).toBe("13");
    expect(d[1]).toMatchObject({ value: "August", certainty: "sourced" });
    expect(d[2]).toMatchObject({ code: "DP470A", value: null, certainty: "unknown" });
    expect(decodeProductionDate("5J")![1]).toMatchObject({ value: "September", certainty: "inferred", source: sources.fordDateScheme });
    expect(decodeProductionDate("5I")![1].certainty).toBe("unknown"); // Ford skips I
    expect(decodeProductionDate("40C")).toBeNull();
    expect(decodeProductionDate("C3")).toBeNull();
  });
});

describe("engine", () => {
  it("decodes a casting date like the timing cover example", () => {
    const d = decodeCastingDate("4b16")!;
    expect(d.map((f) => f.value)).toEqual(["1954", "February", "16"]);
    expect(d[0].certainty).toBe("inferred");
    expect(decodeCastingDate("4B32")).toBeNull();
  });

  it("decodes casting numbers by prefix and basic number", () => {
    const c = decodeCastingNumber("EBU-6015")!;
    expect(c[0]).toMatchObject({ value: expect.stringMatching(/^239 V8, 1954 cars/), certainty: "sourced" });
    expect(c[1]).toMatchObject({ value: "Cylinder block (casting number)", source: sources.yblock5455 });
    expect(decodeCastingNumber("EBV 6015 F")![0].note).toMatch(/Not a 1954 car engine/);
    expect(decodeCastingNumber("EBU-6049")![1]).toMatchObject({ value: "engine (6000s group)", certainty: "inferred" });
    expect(decodeCastingNumber("XYZ-6015")![0].certainty).toBe("unknown");
    expect(decodeCastingNumber("6015")).toBeNull();
  });

  it("reads the CF mark", () => {
    expect(decodeEnginePlant("cf")![0].value).toBe("Cleveland");
    expect(decodeEnginePlant("none")![0].value).toBe("Dearborn");
    expect(decodeEnginePlant("maybe")).toBeNull();
  });
});

describe("tags", () => {
  it("knows the factory distributor numbers", () => {
    expect(decodeDistributor("fae 12127 a")![0]).toMatchObject({ code: "FAE-12127-A", certainty: "sourced", source: sources.shopSupplement158 });
    expect(decodeDistributor("B4A-12127-A")![0].note).toMatch(/Forum post only/);
    expect(decodeDistributor("C3TF-12127-AA")![0]).toMatchObject({ value: null, note: expect.stringMatching(/replacement/) });
    expect(decodeDistributor("hello")).toBeNull();
  });

  it("reads the carburetor ID and version letter", () => {
    const c = decodeCarburetor("EBU-E")!;
    expect(c[0].value).toMatch(/239 V8/);
    expect(c[1]).toMatchObject({ value: "Fordomatic", certainty: "sourced" });
    expect(decodeCarburetor("EBU")!).toHaveLength(1);
    expect(decodeCarburetor("EBP-9510")![0].value).toMatch(/223 six/);
    expect(decodeCarburetor("8BA")).toBeNull();
  });

  it("decodes axle ratios and tooth counts against the 1954 tables", () => {
    const r = decodeAxleTag("3.90")!;
    expect(r[0]).toMatchObject({ value: "3.90", certainty: "sourced" });
    expect(r[1].value).toContain("V8 3-speed (standard)");
    const t = decodeAxleTag("41/10")!;
    expect(t[0]).toMatchObject({ value: "4.10", certainty: "inferred" });
    expect(t[1].value).toContain("V8 overdrive (standard)");
    expect(decodeAxleTag("3.73")![1]).toMatchObject({ value: null, certainty: "unknown" });
    expect(decodeAxleTag("10/41")).toBeNull();
    expect(expectedAxleRatios("v8", "fordomatic")[0]).toBe(3.54);
  });

  it("names the transmission", () => {
    expect(decodeTransmission("Fordomatic")![0].value).toMatch(/^Fordomatic/);
    expect(decodeTransmission("od")![0].code).toBe("overdrive");
    expect(decodeTransmission("cvt")).toBeNull();
  });
});

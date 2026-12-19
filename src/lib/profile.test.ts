import { describe, expect, it } from "vitest";
import { decodeValue, fieldsForPart, loadDraft, profileErrors, saveDraft } from "./profile";
import type { CarProfile } from "./types";
import profileJson from "../../data/1954-ford/profile.json";

const base = (over: Partial<CarProfile["fields"][number]> = {}): CarProfile => ({
  id: "p", name: "P", vehicle_id: "1954-ford",
  fields: [{ id: "serial", label: "Serial", decoder: "serial", where: "plate", photo: "plate", value: null, affects: [{ part_ids: ["a"], why: "w", source_ref: "s" }], ...over }],
});

describe("decodeValue", () => {
  it("routes serials through decodeSerial", () => {
    const f = decodeValue("serial", "U4FV123456")!;
    expect(f.map((x) => x.label)).toEqual(["Engine", "Year", "Plant", "Body", "Unit number"]);
    expect(f[3].value).toBe("Crestline Victoria hardtop (60B)");
  });
  it("returns null for bad input or unknown decoders, [] for photos", () => {
    expect(decodeValue("serial", "nope")).toBeNull();
    expect(decodeValue("nope", "x")).toBeNull();
    expect(decodeValue("photo", "taken")).toEqual([]);
    expect(decodeValue("paint", " ")).toBeNull();
  });
});

describe("profileErrors", () => {
  const parts = new Set(["a"]);
  it("accepts the real profile", () => {
    const real = profileJson as CarProfile;
    const ids = new Set(real.fields.flatMap((f) => f.affects.flatMap((d) => d.part_ids)));
    expect(profileErrors(real, ids)).toEqual([]);
  });
  it("needs a source_ref and a decodable value", () => {
    expect(profileErrors(base({ value: "U4FV1" }), parts)).toEqual(["profile serial: a value needs a source_ref (who read it, from what)"]);
    expect(profileErrors(base({ value: "bogus", source_ref: "owner:stefan" }), parts)[0]).toMatch(/not a valid serial code/);
    expect(profileErrors(base({ value: "U4FV1", source_ref: "owner:stefan" }), parts)).toEqual([]);
  });
  it("flags unknown decoders, unknown parts and em dashes", () => {
    const e = profileErrors(base({ decoder: "x", where: "a — b", affects: [{ part_ids: ["zz"], why: "w", source_ref: "s" }] }), parts);
    expect(e).toContain('profile serial: unknown decoder "x"');
    expect(e).toContain("profile serial affects 0: unknown part zz");
    expect(e).toContain("profile p: em dash in text");
  });
});

it("finds the fields that decide a part", () => {
  expect(fieldsForPart(base(), "a").map((f) => f.id)).toEqual(["serial"]);
  expect(fieldsForPart(base(), "b")).toEqual([]);
});

it("round-trips the draft and ignores junk", () => {
  const store: Record<string, string> = {};
  const s = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => void (store[k] = v) };
  saveDraft({ serial: "U4FV1" }, s);
  expect(loadDraft(s)).toEqual({ serial: "U4FV1" });
  store["crp-profile-draft"] = "[1]";
  expect(loadDraft(s)).toEqual({});
});

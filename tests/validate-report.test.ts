import { describe, expect, it } from "vitest";
import { hashIp, isJson, isSameOrigin, parseReport } from "../functions/api/_validate";

const j = (o: unknown) => JSON.stringify(o);

describe("parseReport", () => {
  it("accepts a valid report and trims contact", () => {
    expect(parseReport(j({ element_id: "wire:w12.a-b", message: "black/red on my car", contact: " a@b.c " }))).toEqual({
      element_id: "wire:w12.a-b",
      message: "black/red on my car",
      contact: "a@b.c",
    });
  });

  it("drops empty contact", () => {
    expect(parseReport(j({ element_id: "x", message: "m", contact: "" }))).toEqual({ element_id: "x", message: "m" });
  });

  it.each([
    ["not json", "{"],
    ["array", "[]"],
    ["null", "null"],
    ["missing id", j({ message: "m" })],
    ["bad id chars", j({ element_id: "<svg>", message: "m" })],
    ["id too long", j({ element_id: "a".repeat(65), message: "m" })],
    ["id not string", j({ element_id: 1, message: "m" })],
    ["blank message", j({ element_id: "x", message: "   " })],
    ["message too long", j({ element_id: "x", message: "a".repeat(2001) })],
    ["contact too long", j({ element_id: "x", message: "m", contact: "a".repeat(201) })],
    ["contact not string", j({ element_id: "x", message: "m", contact: 5 })],
    ["unknown key", j({ element_id: "x", message: "m", ip: "1.2.3.4" })],
  ])("rejects %s", (_, text) => {
    expect(parseReport(text)).toBeNull();
  });

  it("accepts limits exactly", () => {
    expect(parseReport(j({ element_id: "a".repeat(64), message: "a".repeat(2000), contact: "a".repeat(200) }))).not.toBeNull();
  });
});

describe("headers", () => {
  it("isJson", () => {
    expect(isJson("application/json")).toBe(true);
    expect(isJson("Application/JSON; charset=utf-8")).toBe(true);
    expect(isJson("text/plain")).toBe(false);
    expect(isJson(null)).toBe(false);
  });

  it("isSameOrigin", () => {
    expect(isSameOrigin("https://ford.example", "https://ford.example/api/report")).toBe(true);
    expect(isSameOrigin("https://evil.example", "https://ford.example/api/report")).toBe(false);
    expect(isSameOrigin(null, "https://ford.example/api/report")).toBe(false);
  });
});

describe("hashIp", () => {
  it("is salted, stable and hides the IP", async () => {
    const a = await hashIp("1.2.3.4", "s1");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).toBe(await hashIp("1.2.3.4", "s1"));
    expect(a).not.toBe(await hashIp("1.2.3.4", "s2"));
    expect(a).not.toContain("1.2.3.4");
  });
});

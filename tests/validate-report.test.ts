import { describe, expect, it } from "vitest";
import { hashIp, ipKey, isJson, isSameOrigin, parseReport, readLimited } from "../functions/api/_validate";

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

describe("ipKey", () => {
  it.each([
    ["1.2.3.4", "1.2.3.4"],
    ["::ffff:1.2.3.4", "1.2.3.4"],
    ["2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:db8:1:2::/64"],
    ["2001:0DB8:0001:0002:ffff::1", "2001:db8:1:2::/64"],
    ["2001:db8::1", "2001:db8:0:0::/64"],
    ["2001:db8:1:2::", "2001:db8:1:2::/64"],
    ["::1", "0:0:0:0::/64"],
    ["fe80::1%eth0", "fe80:0:0:0::/64"],
  ])("%s -> %s", (ip, key) => {
    expect(ipKey(ip)).toBe(key);
  });

  it("puts one /64 in one bucket", () => {
    expect(ipKey("2001:db8:1:2::5")).toBe(ipKey("2001:db8:1:2:ffff:ffff:ffff:ffff"));
    expect(ipKey("2001:db8:1:2::5")).not.toBe(ipKey("2001:db8:1:3::5"));
  });
});

describe("readLimited", () => {
  const stream = (...chunks: string[]) =>
    new ReadableStream<Uint8Array>({
      start(c) {
        for (const s of chunks) c.enqueue(new TextEncoder().encode(s));
        c.close();
      },
    });

  it("reads a body at the limit", async () => {
    expect(await readLimited(stream("ab", "cd"), 4)).toBe("abcd");
  });

  it("returns null past the limit", async () => {
    expect(await readLimited(stream("ab", "cd", "e"), 4)).toBeNull();
  });

  it("treats a missing body as empty", async () => {
    expect(await readLimited(null, 4)).toBe("");
  });
});

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const bulletins: { id: string; systems: string[]; urls: string[]; source: string }[] = read("data/1954-ford/bulletins.json");
const systemIds = new Set(read("data/1954-ford/systems.json").map((s: { id: string }) => s.id));

describe("bulletins.json", () => {
  it("parses as a non-empty array", () => {
    expect(bulletins.length).toBeGreaterThan(0);
  });

  it("has unique ids", () => {
    expect(new Set(bulletins.map((b) => b.id)).size).toBe(bulletins.length);
  });

  it("uses only known system ids", () => {
    for (const b of bulletins) for (const s of b.systems) expect(systemIds, `${b.id}: ${s}`).toContain(s);
  });

  it("links only https urls", () => {
    for (const b of bulletins) {
      expect(b.urls.length).toBeGreaterThan(0);
      for (const u of b.urls) expect(new URL(u).protocol, `${b.id}: ${u}`).toBe("https:");
    }
  });
});

import { describe, expect, it } from "vitest";
import kb from "../../../data/1954-ford/kb.json";
import { parseBody, sourceTokens } from "./KbEntryView";

const parts = import.meta.glob<{ id: string }[]>("../../../data/1954-ford/parts/*.json", { eager: true, import: "default" });
const partIds = new Set(Object.values(parts).flat().map((p) => p.id));

describe("kb.json", () => {
  it("every entry except the legend cites only http(s) sources", () => {
    for (const e of kb.filter((e) => e.id !== "kb-color-legend")) {
      const tokens = sourceTokens(e.source_ref);
      expect(tokens.length, e.id).toBeGreaterThan(0);
      for (const t of tokens) expect(t, e.id).toMatch(/^https?:\/\/\S+$/);
    }
  });

  it("related_ids point at existing parts", () => {
    for (const e of kb) for (const r of e.related_ids) expect(partIds.has(r), `${e.id} -> ${r}`).toBe(true);
  });

  it("has unique ids and no em dashes", () => {
    expect(new Set(kb.map((e) => e.id)).size).toBe(kb.length);
    for (const e of kb) expect(`${e.title}${e.body}`).not.toMatch(/\u2014/);
  });
});

describe("parseBody", () => {
  it("splits paragraphs and lists", () => {
    expect(parseBody("Intro:\n- a\n- b\n\nEnd.")).toEqual([
      { text: ["Intro:"], items: ["a", "b"] },
      { text: ["End."], items: [] },
    ]);
  });
});

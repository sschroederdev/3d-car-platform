import { describe, expect, it } from "vitest";
import type { VehicleFiles } from "../src/lib/load";
import { checkLookup, fingerprint, readScanChecks, RESULTS, type ScanCheckRun } from "./scan-checks";
import { bucketOf, buildChecklist, collectItems, type CheckItem } from "./verify-checklist";

const item = (source_ref: string, value = "12 to 15 ft-lb", where = "part x"): CheckItem => ({ label: "x", value, where, source_ref });

describe("bucketOf", () => {
  it("files a value under the first 7098-54 page it cites", () => {
    expect(bucketOf(item("Ford 7098-54 p.155 (scan PDF p.50) Toboldt, Fix Your Ford (1962) p.17"))).toEqual({ bucket: "ford", page: 155, scan: 50 });
  });
  it("prefers the AMA sheet over Fix Your Ford", () => {
    expect(bucketOf(item("Toboldt, Fix Your Ford (1962) p.13 https://over-drive-magazine.com/a/1954-Ford-I-6-and-V-8-AMA-1-25.pdf#page=4"))).toEqual({ bucket: "ama", page: 4 });
  });
  it("sends a part number with a vendor link to the vendor list even when Ford pages are cited", () => {
    expect(bucketOf(item("Ford 7098-54 p.155 https://cgfordparts.com/x", "part number EAA-6256")).bucket).toBe("vendor");
  });
  it("keeps a measured value with a vendor link under its Ford page", () => {
    expect(bucketOf(item("Ford 7098-54 p.155 https://cgfordparts.com/x")).bucket).toBe("ford");
  });
  it("lists hand-made groupings with no document as other", () => {
    expect(bucketOf(item("Grouped by hand")).bucket).toBe("other");
  });
});

const files = (): VehicleFiles => ({
  meta: { id: "t", name: "t", system_voltage: 6, ground_polarity: "positive" } as VehicleFiles["meta"],
  systems: [],
  groups: [],
  parts: {
    "parts/engine.json": [
      {
        id: "p1", name: "Oil pan", system_id: "engine", ford_numbers: [], source_ref: "Ford 7098-54 p.155", confidence: "factory",
        specs: [
          { label: "Bolt torque", value: "12 to 15 ft-lb", source_ref: "Ford 7098-54 p.155 (scan PDF p.50)", confidence: "unverified" },
          { label: "Gasket", value: "cork", source_ref: "Ford 7098-54 p.155", confidence: "verified" },
        ],
      },
    ],
  },
  connections: {},
  kb: [],
  walkthroughs: {
    "walkthroughs/a.json": { id: "a", specs: [{ label: "Oil pan: Bolt torque", value: "12 to 15 ft-lb", source_ref: "Ford 7098-54 p.155", confidence: "unverified" }] } as unknown as VehicleFiles["walkthroughs"][string],
    "walkthroughs/b.json": { id: "b", specs: [{ label: "Oil pan: Bolt torque", value: "12 to 15 ft-lb", source_ref: "Ford 7098-54 p.155", confidence: "unverified" }] } as unknown as VehicleFiles["walkthroughs"][string],
  },
  assemblies: [],
});

describe("buildChecklist", () => {
  it("collects only unverified values", () => {
    expect(collectItems(files()).map((i) => i.where)).toEqual(["part p1", "walkthrough a", "walkthrough b"]);
  });
  it("lists a repeated value once with every place it is used, under the page with its scan page", () => {
    const md = buildChecklist(files());
    expect(md).toContain("### p.155 (scan PDF p.50)");
    expect(md.match(/Bolt torque/g)).toHaveLength(1);
    expect(md).toContain("(part p1, walkthrough a, walkthrough b)");
    expect(md).not.toContain("cork");
  });
});

const runs = (result: ScanCheckRun["checks"][number]["result"], f = files()): ScanCheckRun[] => [
  { date: "2026-12-25", read_by: "model", checks: collectItems(f).map((i) => ({ where: i.where, label: i.label, result, of: fingerprint(i), note: "a note" })) },
];

describe("scan checks", () => {
  it("moves a value the scan agrees with out of the open list", () => {
    const md = buildChecklist(files(), runs("agrees"));
    expect(md).not.toContain("## Still open");
    expect(md.split("## Model read the page and it matches")[1]).toContain("Bolt torque");
  });
  it("keeps an unclear reading open and says why", () => {
    const md = buildChecklist(files(), runs("unclear"));
    expect(md.split("## Still open")[1]).toContain("_Scan is unclear: a note._");
  });
  it("lapses when the value changes", () => {
    const changed = files();
    changed.parts["parts/engine.json"][0].specs![0].value = "15 to 18 ft-lb";
    const look = checkLookup(runs("agrees"));
    expect(collectItems(changed).map((i) => look(i)?.result)).toEqual([undefined, "agrees", "agrees"]);
  });
  it("records each item once per run, with a known result", () => {
    for (const run of readScanChecks("data/1954-ford")) {
      const keys = run.checks.map((c) => `${c.where} ${c.label}`);
      expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
      expect(run.checks.filter((c) => !RESULTS.includes(c.result))).toEqual([]);
    }
  });
});

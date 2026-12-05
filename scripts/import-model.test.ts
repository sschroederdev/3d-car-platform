import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Document, NodeIO } from "@gltf-transform/core";
import { beforeEach, describe, expect, it } from "vitest";
import { importModel, parseImportArgs } from "./import-model";

const ok = ["in.glb", "--title", "Ford Crestline Sunliner", "--author", "niev", "--source", "https://sketchfab.com/3d-models/x", "--license", "CC-BY-4.0"];
const without = (flag: string) => ok.filter((_, i) => ok[i] !== flag && ok[i - 1] !== flag);

describe("parseImportArgs", () => {
  it("parses required args, slugs the title, links the license", () => {
    const a = parseImportArgs([...ok, "--author-url", "https://sketchfab.com/niev", "--ratio", "0.3"]);
    expect(a.slug).toBe("ford-crestline-sunliner");
    expect(a.ratio).toBe(0.3);
    expect(a.attribution).toMatchObject({ author: "niev", authorUrl: "https://sketchfab.com/niev", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" });
  });
  it.each(["--title", "--author", "--source", "--license"])("requires %s", (f) => expect(() => parseImportArgs(without(f))).toThrow(`${f} is required`));
  it.each([
    [["--license", "CC-BY-NC-4.0"], /not allowed/],
    [["--source", "javascript:alert(1)"], /https/],
    [["--author-url", "http://x.com"], /https/],
    [["--ratio", "0"], /ratio/],
    [["--bogus", "1"], /bogus/],
  ])("rejects %j", (extra, err) => expect(() => parseImportArgs([...ok, ...extra])).toThrow(err));
  it("rejects other file types", () => expect(() => parseImportArgs(["in.obj", ...ok.slice(1)])).toThrow(/\.glb or \.gltf/));
});

describe("importModel", () => {
  let dir: string;
  let paths: { models: string; readme: string; outDir: string };
  const tri = (name: string) => {
    const doc = new Document();
    const buf = doc.createBuffer();
    const pos = doc.createAccessor().setType("VEC3").setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])).setBuffer(buf);
    const mesh = doc.createMesh().addPrimitive(doc.createPrimitive().setAttribute("POSITION", pos));
    doc.createScene().addChild(doc.createNode(name).setMesh(mesh));
    return doc;
  };
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "crp-import-"));
    paths = { models: join(dir, "models.json"), readme: join(dir, "README.md"), outDir: join(dir, "out") };
    writeFileSync(paths.models, JSON.stringify({ car: { label: "Car", url: "/models/car-standin.glb", nodes: ["a"] } }));
    writeFileSync(paths.readme, "# 3D models\n");
  });

  it("writes the GLB, keeps node names, appends models.json and README", async () => {
    await new NodeIO().write(join(dir, "in.glb"), tri("grille"));
    const r = await importModel([join(dir, "in.glb"), ...ok.slice(1)], paths);
    expect(r.nodes).toEqual(["grille"]);
    expect(r.out).toBe(join(paths.outDir, "ford-crestline-sunliner.glb"));
    const models = JSON.parse(readFileSync(paths.models, "utf8"));
    expect(Object.keys(models)).toEqual(["car", "ford-crestline-sunliner"]);
    expect(models["ford-crestline-sunliner"]).toMatchObject({ url: "/models/ford-crestline-sunliner.glb", nodes: ["grille"], attribution: { license: "CC-BY-4.0" } });
    expect(readFileSync(paths.readme, "utf8")).toContain("## ford-crestline-sunliner.glb\n\n- **Title:** [Ford Crestline Sunliner](https://sketchfab.com/3d-models/x)");
    await expect(importModel([join(dir, "in.glb"), ...ok.slice(1)], paths)).rejects.toThrow(/already exists/);
  });

  it("converts a .gltf with a sibling .bin", async () => {
    await new NodeIO().write(join(dir, "scene.gltf"), tri("bumper"));
    expect((await importModel([join(dir, "scene.gltf"), ...ok.slice(1)], paths)).nodes).toEqual(["bumper"]);
  });

  it("refuses .gltf uris outside its directory and writes nothing", async () => {
    await new NodeIO().write(join(dir, "scene.gltf"), tri("bumper"));
    const json = JSON.parse(readFileSync(join(dir, "scene.gltf"), "utf8"));
    json.buffers[0].uri = "../../etc/passwd";
    const sub = join(dir, "sub.gltf");
    writeFileSync(sub, JSON.stringify(json));
    await expect(importModel([sub, ...ok.slice(1)], paths)).rejects.toThrow(/refusing uris.*etc\/passwd/);
    expect(JSON.parse(readFileSync(paths.models, "utf8"))).not.toHaveProperty("ford-crestline-sunliner");
  });
});

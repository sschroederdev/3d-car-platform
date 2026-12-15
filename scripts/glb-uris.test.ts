import { mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { externalUris, unsafeGltfUris } from "./glb-uris";

const glb = (json: object) => {
  const text = new TextEncoder().encode(JSON.stringify(json).padEnd(Math.ceil(JSON.stringify(json).length / 4) * 4, " "));
  const out = new Uint8Array(20 + text.length);
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x46546c67, true);
  v.setUint32(4, 2, true);
  v.setUint32(8, out.length, true);
  v.setUint32(12, text.length, true);
  v.setUint32(16, 0x4e4f534a, true);
  out.set(text, 20);
  return out;
};

describe("externalUris", () => {
  it("passes the committed stand-in model", () => {
    expect(externalUris(readFileSync("public/models/car-standin.glb"))).toEqual([]);
  });

  it("allows embedded buffers and data: URIs", () => {
    expect(externalUris(glb({ buffers: [{ byteLength: 4 }], images: [{ uri: "data:image/png;base64,AA==" }] }))).toEqual([]);
  });

  it("flags file and relative uris", () => {
    expect(externalUris(glb({ buffers: [{ uri: "/home/u/.ssh/id_rsa" }], images: [{ uri: "../x.png" }, { uri: 5 }] }))).toEqual([
      "../x.png",
      "5",
      "/home/u/.ssh/id_rsa",
    ]);
  });

  it("rejects non-GLB input", () => {
    expect(() => externalUris(new TextEncoder().encode('{"asset":{}}'.padEnd(24)))).toThrow(/not a GLB/);
  });
});

describe("unsafeGltfUris", () => {
  it("allows files inside the .gltf directory, flags traversal, absolute, schemes and missing files", () => {
    const dir = mkdtempSync(join(tmpdir(), "crp-uris-"));
    mkdirSync(join(dir, "textures"));
    writeFileSync(join(dir, "scene.bin"), "");
    writeFileSync(join(dir, "textures", "a b.png"), "");
    const outside = mkdtempSync(join(tmpdir(), "crp-outside-"));
    writeFileSync(join(outside, "link.png"), "");
    symlinkSync(outside, join(dir, "linked"), process.platform === "win32" ? "junction" : "dir");
    const uris = ["scene.bin", "textures/a%20b.png", "../x.bin", "/etc/passwd", "file:///etc/passwd", "missing.bin", "linked/link.png", "data:x"];
    writeFileSync(join(dir, "scene.gltf"), JSON.stringify({ buffers: uris.slice(0, 4).map((uri) => ({ uri })), images: uris.slice(4).map((uri) => ({ uri })) }));
    expect(unsafeGltfUris(join(dir, "scene.gltf")).sort()).toEqual(["../x.bin", "/etc/passwd", "file:///etc/passwd", "linked/link.png", "missing.bin"]);
  });
});

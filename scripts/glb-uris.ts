import { readFileSync, realpathSync } from "node:fs";
import { dirname, isAbsolute, resolve, sep } from "node:path";

type GltfJson = { images?: { uri?: unknown }[]; buffers?: { uri?: unknown }[] };
const uris = (json: GltfJson) => [...(json.images ?? []), ...(json.buffers ?? [])].map((x) => x.uri).filter((u) => u !== undefined);
const isData = (u: unknown) => typeof u === "string" && u.startsWith("data:");

// Lists image/buffer uris in a GLB's JSON chunk that are not data: URIs.
// NodeIO resolves such uris against the local disk, so a crafted file could pull any local file into public/models.
export function externalUris(glb: Uint8Array): string[] {
  const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  if (glb.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB (bad magic)");
  const len = view.getUint32(12, true);
  if (view.getUint32(16, true) !== 0x4e4f534a || 20 + len > glb.byteLength) throw new Error("not a GLB (no JSON chunk)");
  const json = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + len))) as GltfJson;
  return uris(json).filter((u) => !isData(u)).map(String);
}

/** Uris in a .gltf that are not data: and do not resolve (after symlinks) to an existing file inside the .gltf's directory. */
export function unsafeGltfUris(gltfPath: string): string[] {
  const dir = realpathSync(dirname(gltfPath));
  const inside = (u: unknown) => {
    if (typeof u !== "string" || /^[a-z][a-z0-9+.-]*:/i.test(u)) return false;
    try {
      const p = decodeURIComponent(u);
      return !isAbsolute(p) && realpathSync(resolve(dir, p)).startsWith(dir + sep);
    } catch {
      return false;
    }
  };
  return uris(JSON.parse(readFileSync(gltfPath, "utf8")) as GltfJson).filter((u) => !isData(u) && !inside(u)).map(String);
}

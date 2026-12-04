// Lists image/buffer uris in a GLB's JSON chunk that are not data: URIs.
// NodeIO resolves such uris against the local disk, so a crafted file could pull any local file into public/models.
export function externalUris(glb: Uint8Array): string[] {
  const view = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  if (glb.byteLength < 20 || view.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB (bad magic)");
  const len = view.getUint32(12, true);
  if (view.getUint32(16, true) !== 0x4e4f534a || 20 + len > glb.byteLength) throw new Error("not a GLB (no JSON chunk)");
  const json = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + len))) as {
    images?: { uri?: unknown }[];
    buffers?: { uri?: unknown }[];
  };
  return [...(json.images ?? []), ...(json.buffers ?? [])]
    .map((x) => x.uri)
    .filter((u) => u !== undefined && !(typeof u === "string" && u.startsWith("data:")))
    .map(String);
}

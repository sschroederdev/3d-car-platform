// Fetching the car's model files. No three.js in here, so the page can start the download before the 3D code has arrived.
import files from "virtual:car-files";

const wanted = new Map<string, Promise<ArrayBuffer>>();

/** The model files are gzipped at build time, because Cloudflare sends GLB files uncompressed. The dev server hands out the plain file. */
async function read(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
  const packed = await res.arrayBuffer(), [a, b] = new Uint8Array(packed);
  if (a !== 0x1f || b !== 0x8b) return packed;
  return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

/** One download per file, however many places ask for it. A failed one can be tried again. */
export function modelFile(url: string): Promise<ArrayBuffer> {
  let file = wanted.get(url);
  if (!file) {
    file = read(url);
    wanted.set(url, file);
    // The parsed model is kept by the loader; the bytes need not be.
    file.then(() => setTimeout(() => wanted.delete(url), 10_000), () => wanted.delete(url));
  }
  return file;
}

/** Where each model's files are: a light one to show first and, in a build, the full one for looking closely. */
export const MODEL_FILES = files;

/** Start on the car while the 3D code is still loading. */
export const prefetchCar = () => void modelFile(files.car.light).catch(() => {});

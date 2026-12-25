import { useSyncExternalStore } from "react";

// Hash router, no dependency. Pages read params from useRoute() and navigate with plain <a href={href...}>.
export type Route =
  | { page: "wiring" }
  | { page: "parts" }
  | { page: "part"; id: string }
  | { page: "3d" }
  | { page: "kb" }
  | { page: "car" }
  | { page: "services" }
  | { page: "service"; id: string }
  | { page: "notfound" };

export function parseHash(hash: string): Route {
  const [first = "", ...rest] = hash.replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean);
  const takesId = first === "part" || first === "service";
  if (rest.length > (takesId ? 1 : 0)) return { page: "notfound" };
  switch (first) {
    case "": return { page: "parts" };
    case "wiring": case "parts": case "3d": case "kb": case "services": case "car": return { page: first };
    case "part": case "service": return rest[0] ? { page: first, id: decodeURIComponent(rest[0]) } : { page: "notfound" };
    default: return { page: "notfound" };
  }
}

export const href = {
  wiring: "#/wiring",
  parts: "#/parts",
  /** The parts list, showing one system. */
  partsIn: (system: string) => `#/parts?system=${encodeURIComponent(system)}`,
  part: (id: string) => `#/part/${encodeURIComponent(id)}`,
  viewer3d: "#/3d",
  kb: "#/kb",
  car: "#/car",
  carField: (id: string) => `#/car?field=${encodeURIComponent(id)}`,
  kbEntry: (id: string) => `#/kb?entry=${encodeURIComponent(id)}`,
  services: "#/services",
  service: (id: string) => `#/service/${encodeURIComponent(id)}`,
  /** A walkthrough opened at one step (1-based), in the 3D walk-through when `in3d`. */
  serviceStep: (id: string, step: number, in3d: boolean) => `#/service/${encodeURIComponent(id)}?step=${step}${in3d ? "&view=3d" : ""}`,
  /** 3D view focused on a model node. */
  viewer3dPart: (node: string) => `#/3d?part=${encodeURIComponent(node)}`,
};

const subscribe = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => location.hash));
}

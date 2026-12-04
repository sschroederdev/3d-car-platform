import { useSyncExternalStore } from "react";

// Hash router, no dependency. Pages read params from useRoute() and navigate with plain <a href={href...}>.
export type Route =
  | { page: "overview" }
  | { page: "wiring" }
  | { page: "parts" }
  | { page: "part"; id: string }
  | { page: "3d" }
  | { page: "kb" }
  | { page: "notfound" };

export function parseHash(hash: string): Route {
  const [first = "", ...rest] = hash.replace(/^#\/?/, "").split("?")[0].split("/").filter(Boolean);
  if (rest.length > (first === "part" ? 1 : 0)) return { page: "notfound" };
  switch (first) {
    case "": return { page: "overview" };
    case "wiring": case "parts": case "3d": case "kb": return { page: first };
    case "part": return rest[0] ? { page: "part", id: decodeURIComponent(rest[0]) } : { page: "notfound" };
    default: return { page: "notfound" };
  }
}

export const href = {
  overview: "#/",
  wiring: "#/wiring",
  parts: "#/parts",
  part: (id: string) => `#/part/${encodeURIComponent(id)}`,
  viewer3d: "#/3d",
  kb: "#/kb",
};

export const navigate = (hash: string) => { location.hash = hash; };

const subscribe = (cb: () => void) => {
  addEventListener("hashchange", cb);
  return () => removeEventListener("hashchange", cb);
};

export function useRoute(): Route {
  return parseHash(useSyncExternalStore(subscribe, () => location.hash));
}

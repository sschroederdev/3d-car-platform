export type Action = "translate" | "rotate" | "scale" | "hide" | "remove" | "deselect";

const KEYS: Record<string, Action> = { g: "translate", r: "rotate", s: "scale", h: "hide", x: "remove", delete: "remove", escape: "deselect" };

/** The editor action for a key press, Blender's keys, or null. Keys held with Ctrl, Cmd or Alt belong to the browser. */
export const shortcut = (e: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">): Action | null =>
  e.ctrlKey || e.metaKey || e.altKey ? null : KEYS[e.key.toLowerCase()] ?? null;

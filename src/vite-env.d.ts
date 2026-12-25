/// <reference types="vite/client" />
/** True only on the dev server when local-models/crestline.glb exists (see vite.config.ts). */
declare const __LOCAL_CAR__: boolean;

// These are made by scripts/vite-plugin.ts.
declare module "virtual:catalog" {
  const catalog: import("./lib/catalog").Catalog;
  export default catalog;
}
declare module "virtual:car-models" {
  // Written by scripts/gen-standin.ts (stand-ins) and scripts/import-model.ts (third-party models).
  const models: Record<string, {
    label: string; url: string; note?: string; nodes: string[];
    /** What each shape is based on. A modeled part without `sourced` is an estimate. */
    parts?: Record<string, { sourced?: string; need?: string }>;
    attribution?: { title: string; author: string; authorUrl?: string; source: string; license: string; licenseUrl: string };
  }>;
  export default models;
}
declare module "virtual:car-files" {
  const files: Record<string, { light: string; full?: string }>;
  export default files;
}

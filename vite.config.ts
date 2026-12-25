import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { siteData } from "./scripts/vite-plugin";

export default defineConfig(({ command }) => ({
  plugins: [react(), siteData()],
  // The owner's car model (npm run local:car) must never ship, so only the dev server knows about it.
  define: { __LOCAL_CAR__: command === "serve" && existsSync(fileURLToPath(new URL("local-models/crestline.glb", import.meta.url))) },
  // three.js is lazy-loaded on the 3D route only
  build: { chunkSizeWarningLimit: 1000 },
}));

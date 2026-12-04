import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // three.js is lazy-loaded on the 3D route only
  build: { chunkSizeWarningLimit: 1000 },
});

import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@copilotforce/content": path.resolve(__dirname, "../../packages/content/src/index.ts"),
      "@copilotforce/engine": path.resolve(__dirname, "../../packages/engine/src/index.ts"),
    },
  },
});

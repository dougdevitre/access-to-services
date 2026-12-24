import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const resourcesPath = fileURLToPath(new URL("./mo-resources.json", import.meta.url));

/**
 * The tool loads ./mo-resources.json at run time. The file stays at the repo
 * root, where the validation scripts read it, so this plugin serves it during
 * `npm run dev` and copies it into the build.
 */
function resourceDirectory() {
  return {
    name: "access-to-services:resource-directory",
    configureServer(server) {
      server.middlewares.use("/mo-resources.json", (_req, res) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(readFileSync(resourcesPath));
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "mo-resources.json", source: readFileSync(resourcesPath) });
    },
  };
}

export default defineConfig({
  root: "site",
  base: "./",
  plugins: [react(), resourceDirectory()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    // No inlined scripts or data: URLs for code, so a strict script-src 'self' works.
    modulePreload: { polyfill: false },
  },
  server: { port: 5173, strictPort: false },
  test: {
    // Tests live at the repo root, not under site/. tests/eligibility.test.js is a
    // plain Node script (npm test), so only .jsx and .mjs test files run here.
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: ["tests/**/*.test.{jsx,mjs}"],
  },
});

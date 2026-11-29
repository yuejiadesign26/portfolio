import { resolve } from "node:path";
import { defineConfig } from "vite";

// Multi-page static site. `npm run build` outputs plain files to dist/
// (relative paths, so it works on GitHub Pages sub-folders and Netlify).
const pages = [
  "index",
  "works",
  "explorations",
  "about",
  "work-ambient",
  "work-yellogrip",
  "work-iluv",
  "work-disjoin",
];

export default defineConfig({
  base: "./",
  server: {
    // Cloud-sync folders can briefly lock files; don't watch PDFs/node_modules
    // so a locked file can't crash the dev server.
    watch: { ignored: ["**/*.pdf", "**/node_modules/**", "**/dist/**"] },
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
});

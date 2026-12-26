import { defineConfig } from "vite";
import { pages } from "./scripts/pages-plugin.js";

export default defineConfig({
  plugins: [pages()],
  build: { rollupOptions: { input: { index: "index.html", page: "src/page.js" } } },
});

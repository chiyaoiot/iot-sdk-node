import { defineConfig } from "vitest/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root,
  css: {
    postcss: path.join(root, "postcss.config.js"),
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});

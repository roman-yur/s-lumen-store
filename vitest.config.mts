import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    // next-intl imports `next/navigation` without extension; inline it so Vite resolves it.
    server: { deps: { inline: ["next-intl"] } },
  },
});

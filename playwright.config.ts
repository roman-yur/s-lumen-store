import { defineConfig, devices } from "@playwright/test";

// PLAYWRIGHT_DEV=1 starts `next dev` instead of `next start`. Required for
// tests that target routes which only exist outside production builds
// (for example the /_dev/ui demo page).
const useDevServer = process.env.PLAYWRIGHT_DEV === "1";

export default defineConfig({
  testDir: "tests/e2e",
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
  ],
  use: { baseURL: "http://localhost:3000" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: useDevServer ? "pnpm dev" : "pnpm start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
});

import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/gate",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 5,
  timeout: 45_000,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4173", trace: "off" },
  webServer: { command: "node scripts/serve.mjs 4173", url: "http://127.0.0.1:4173", reuseExistingServer: false },
});

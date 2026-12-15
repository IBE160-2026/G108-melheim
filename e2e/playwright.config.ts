import { defineConfig } from "@playwright/test";

// BASE_URL points at the frontend service inside the e2e compose project.
export default defineConfig({
  testDir: "./tests",
  outputDir: "./test-results",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  timeout: 30_000,
  use: {
    baseURL: process.env.BASE_URL ?? "http://frontend:3000",
    browserName: "chromium",
    locale: "nb-NO",
    trace: "off",
  },
});

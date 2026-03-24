import { defineConfig, devices } from "@playwright/test";
import { defineCoverageReporterConfig } from "@bgotink/playwright-coverage";

const isCoverageRun = process.env.PLAYWRIGHT_COVERAGE === "1";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  reporter: isCoverageRun
    ? [
        ["list"],
        [
          "@bgotink/playwright-coverage",
          defineCoverageReporterConfig({
            resultDir: "coverage",
            reports: [
              ["html", { subdir: "html" }],
              ["lcovonly", { file: "lcov.info" }],
              ["text-summary", { file: null }],
            ],
            sourceRoot: ".",
            exclude: ["tests/**", "playwright.config.js"],
          }),
        ],
      ]
    : [["list"]],
  webServer: {
    command: "npm run dev -- --host 0.0.0.0 --port 5173",
    url: "http://localhost:5173",
    // If you already have `vite` running on the same port,
    // Playwright should reuse it instead of erroring.
    reuseExistingServer: true,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});


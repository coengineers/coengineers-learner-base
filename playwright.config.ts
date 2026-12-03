import { defineConfig, devices } from "@playwright/test";
import { readFileSync } from "node:fs";
const target = process.env.APP_TARGET ?? "local";
const staging = target === "staging";
const journeys = process.env.APP_JOURNEYS === "1";
if (!staging && target !== "local")
  throw Error("Choose local or staging for journey tests.");
const baseURL = staging
  ? JSON.parse(readFileSync("hosted.json", "utf8")).staging?.address
  : "http://127.0.0.1:4310";
if (staging && (!baseURL || !/^https:\/\/[a-z0-9.-]+\/?$/i.test(baseURL))) {
  throw Error("Set the staging HTTPS address in hosted.json.");
}
export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: staging || journeys ? undefined : "./tests/e2e/setup.ts",
  fullyParallel: false,
  workers: 1,
  // GitHub's machines are slower than a laptop: a local email or a first page load can take
  // longer than the five second default, which failed checks on changes that touched neither.
  // One retry there as well; a test that needed it is listed as "flaky" in the check's output.
  expect: { timeout: process.env.CI ? 15000 : 5000 },
  retries: process.env.CI ? 1 : 0,
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
    {
      name: "mobile",
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
  webServer:
    staging || journeys
      ? undefined
      : [
          {
            command: "pnpm dev:api",
            url: "http://127.0.0.1:8787/api/health",
            reuseExistingServer: !process.env.CI,
            timeout: 60000,
          },
          {
            command: "pnpm dev",
            url: "http://127.0.0.1:4310",
            reuseExistingServer: !process.env.CI,
            timeout: 60000,
          },
        ],
});

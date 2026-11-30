import { defineConfig, devices } from "@playwright/test";

// Runs only the tests that fail on purpose (*.failing.ts). It is started by the TC23 spec,
// never by the normal projects, so those stay free of a test that is always red.
export default defineConfig({
  testDir: "./src/tests/todomvc",
  testMatch: "**/*.failing.ts",
  // Its own output folder, so this run never cleans the folder of the run that started it
  outputDir: "test-results-intentional-failure",
  workers: 1,
  retries: 0,
  timeout: 30_000,
  reporter: [["list"]],
  use: {
    ...devices["Desktop Chrome"],
    channel: "chrome",
    headless: true,
    baseURL: "https://todomvc.com",
    viewport: { width: 1280, height: 500 },
  },
});

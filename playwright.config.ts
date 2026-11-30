import { defineConfig, devices } from "@playwright/test";

const THE_INTERNET_ORIGIN = "https://the-internet.herokuapp.com";
const TODOMVC_ORIGIN = "https://todomvc.com";

export default defineConfig({
  testDir: "./src/tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  timeout: 30_000,
  reporter: [
    ["list"],
    ["allure-playwright"],
    ["html", { outputFolder: "reports/html/playwright", open: "never" }],
    ["junit", { outputFile: "reports/junit/test-report.xml" }],
  ],
  use: {
    headless: !!process.env.CI,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: {
      mode: "retain-on-failure",
      size: { width: 1920, height: 1080 },
    },
  },
  projects: [
    {
      name: "the-internet",
      testDir: "./src/tests/the-internet",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        baseURL: THE_INTERNET_ORIGIN,
        viewport: { width: 1920, height: 1080 },
      },
    },
    {
      name: "todomvc",
      testDir: "./src/tests/todomvc",
      use: {
        ...devices["Desktop Chrome"],
        channel: "chrome",
        baseURL: TODOMVC_ORIGIN,
        viewport: { width: 1920, height: 1080 },
      },
    },
  ],
});

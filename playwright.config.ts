import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: `npm run build && npm run start -- -p ${PORT}`,
    url: `${baseURL}/masuk`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
  projects: [
    {
      name: "rls",
      testMatch: /rls\.spec\.ts/,
      use: { browserName: "chromium" },
    },
    {
      name: "desktop-chromium",
      testIgnore: [/mobile\.spec\.ts/, /rls\.spec\.ts/],
      use: { ...devices["Desktop Chrome"], browserName: "chromium" },
    },
    {
      name: "desktop-firefox",
      testIgnore: [/mobile\.spec\.ts/, /rls\.spec\.ts/],
      use: { ...devices["Desktop Firefox"], browserName: "firefox" },
    },
    {
      name: "desktop-webkit",
      testIgnore: [/mobile\.spec\.ts/, /rls\.spec\.ts/],
      use: { ...devices["Desktop Safari"], browserName: "webkit" },
    },
    {
      name: "mobile-safari",
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices["iPhone 13"], browserName: "webkit" },
    },
    {
      name: "mobile-chrome",
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices["Pixel 7"], browserName: "chromium" },
    },
    {
      name: "mobile-firefox",
      testMatch: /mobile\.spec\.ts/,
      use: {
        browserName: "firefox",
        viewport: { width: 390, height: 844 },
        hasTouch: true,
      },
    },
  ],
});

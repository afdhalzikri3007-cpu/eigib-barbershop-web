import { defineConfig, devices } from "@playwright/test";

const isRecording = process.env.PW_RECORD === "1";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  timeout: isRecording ? 60_000 : 45_000,
  expect: {
    timeout: isRecording ? 20_000 : 15_000,
  },
  use: {
    baseURL: "http://localhost:3000",
    trace: isRecording ? "on" : "on-first-retry",
    screenshot: isRecording ? "on" : "only-on-failure",
    video: isRecording ? "on" : "retain-on-failure",
    launchOptions: process.env.PW_SLOWMO
      ? { slowMo: Number(process.env.PW_SLOWMO) }
      : undefined,
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "android-mobile",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});

import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  fullyParallel: false,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://127.0.0.1:41739",
    viewport: { width: 1440, height: 900 },
    colorScheme: "dark",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: [
    {
      command: "PORT=41740 DEMO_MODE=true npm run serve",
      url: "http://127.0.0.1:41740/api/health",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: "VITE_WEB_PORT=41739 VITE_SERVER_PORT=41740 npm run dev:web -- --host 127.0.0.1",
      url: "http://127.0.0.1:41739",
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});

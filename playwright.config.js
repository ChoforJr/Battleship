import path from "node:path";
import { defineConfig } from "@playwright/test";
import {
  getPlaywrightBrowserUse,
  projectRoot,
} from "./scripts/playwright-support.cjs";

const port = Number(process.env.PLAYWRIGHT_PORT || 4173);
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: path.join(projectRoot, "tests"),
  timeout: 60_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    headless: true,
    trace: "retain-on-failure",
    ...getPlaywrightBrowserUse(),
  },
  webServer: {
    command: "node scripts/serve-dist.mjs",
    cwd: projectRoot,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    env: { ...process.env, PORT: String(port) },
  },
  projects: [
    {
      name: "desktop-chromium",
      testIgnore: /mobile\.spec\.js/,
      use: {
        viewport: { width: 1440, height: 900 },
        hasTouch: false,
        isMobile: false,
      },
    },
    {
      name: "mobile-375x812",
      use: {
        viewport: { width: 375, height: 812 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 1,
      },
    },
    {
      name: "mobile-390x844",
      use: {
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 1,
      },
    },
  ],
});

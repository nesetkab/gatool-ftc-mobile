import { defineConfig } from "@playwright/test";

const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

export default defineConfig({
  testDir: "e2e",
  outputDir: "test-results",
  workers: 2,
  timeout: 60_000,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: "http://localhost:3000",
    timezoneId: "America/Denver",
    locale: "en-US",
    serviceWorkers: "block",
    // Tests measure things at rest. motion.spec.mjs turns the animations on.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
    // Set CHROME_PATH to use an installed Chrome instead of Playwright's own.
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  projects: [
    { name: "phone", testMatch: /(phone|motion)\.spec\.mjs/, use: { ...phone, viewport: { width: 390, height: 844 } } },
    // The closest thing to an iPhone that runs without one.
    { name: "safari", testMatch: /(phone|layout|motion)\.spec\.mjs/, use: { ...phone, browserName: "webkit", launchOptions: {}, viewport: { width: 390, height: 664 } } },
    { name: "landscape", testMatch: "layout.spec.mjs", use: { ...phone, viewport: { width: 844, height: 390 } } },
    { name: "small", testMatch: "layout.spec.mjs", use: { ...phone, viewport: { width: 320, height: 640 } } },
    { name: "screenshots", testMatch: "screenshots.spec.mjs", use: { ...phone, viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: "npx vite --port 3000", url: "http://localhost:3000", reuseExistingServer: !process.env.CI },
});

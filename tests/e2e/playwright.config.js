import { defineConfig } from '@playwright/test';

// SITE_URL tests a deployed site instead of dist/
const site = process.env.SITE_URL;
const port = 8766;

export default defineConfig({
  timeout: 120_000,
  expect: { timeout: 60_000 },
  forbidOnly: !!process.env.CI,
  use: {
    actionTimeout: 15_000,
    baseURL: site ?? `http://localhost:${port}/`,
    viewport: { width: 1400, height: 900 },
    trace: 'retain-on-failure'
  },
  webServer: site
    ? undefined
    : {
        command: `python3 -m http.server ${port} -d ../../dist`,
        port,
        stderr: 'ignore',
        reuseExistingServer: false
      },
  projects: ['chromium', 'firefox', 'webkit'].map(name => ({
    name,
    use: { browserName: name }
  }))
});

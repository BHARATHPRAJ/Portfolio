import { defineConfig } from '@playwright/test'

const port = 5173

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${port}`,
  },
  // Uses the locally installed Chrome; the bundled Chromium download is blocked on some networks.
  projects: [{ name: 'chrome', use: { channel: 'chrome' } }],
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
})

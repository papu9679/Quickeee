import { defineConfig } from '@playwright/test'
import path from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = path.resolve('.local/browsers')
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 1,
  timeout: 60000,
  use: {
    viewport: { width: 1440, height: 960 },
    screenshot: 'only-on-failure',
    actionTimeout: 7000,
  },
  reporter: 'list',
})

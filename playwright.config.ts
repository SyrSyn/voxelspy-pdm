import { defineConfig, devices } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e', testMatch: '**/*.e2e.ts', timeout: 60000, expect: { timeout: 15000 }, workers: 1,
  use: { baseURL: process.env.PDM_TEST_URL ?? 'http://127.0.0.1:3060', trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } }],
})

import { defineConfig, devices } from '@playwright/test'
import { requirePdmFixtureTarget } from './scripts/lib/pdm-fixture-target'

const target = requirePdmFixtureTarget()
const storage = process.env.STORAGE_ENDPOINT
if (!storage) throw new Error('Set STORAGE_ENDPOINT to the local synthetic fixture object store.')
target.requirePublishedPort(new URL(storage), '9000/tcp')

for (const variable of ['PDM_OPERATOR_DATABASE_URL', 'DATABASE_URL']) {
  const value = process.env[variable]
  if (!value) throw new Error(`Set ${variable} to the local synthetic fixture database.`)
  const database = new URL(value)
  if (!['postgres:', 'postgresql:'].includes(database.protocol) || !database.port ||
    database.pathname !== '/voxelspy_pdm' || database.search || database.hash) {
    throw new Error(`${variable} must identify the fixture PostgreSQL database.`)
  }
  target.requirePublishedPort(new URL(`http://${database.host}`), '5432/tcp')
}

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  workers: 1,
  use: { baseURL: target.app.origin, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
})

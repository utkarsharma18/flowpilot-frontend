import { defineConfig } from '@playwright/test'

const existingFrontend = process.env.FLOWPILOT_E2E_BASE_URL
const baseURL = existingFrontend ?? 'http://127.0.0.1:5175'
const backend = process.env.FLOWPILOT_E2E_BACKEND_URL
if (!existingFrontend && !backend) throw new Error('Set FLOWPILOT_E2E_BACKEND_URL to the backend running against a disposable database.')

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL, channel: process.env.FLOWPILOT_E2E_BROWSER },
  webServer: existingFrontend ? undefined : {
    command: 'npm run dev -- --port 5175 --strictPort',
    env: { BACKEND_PROXY_TARGET: backend ?? '' },
    url: baseURL,
  },
})

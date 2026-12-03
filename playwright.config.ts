import {defineConfig} from '@playwright/test'

// Runs against the real server (src/server.mjs) and the built desk (npm run build first; npm run test:browser does both).
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {baseURL: 'http://127.0.0.1:4181', trace: 'off'},
  webServer: {command: 'PORT=4181 node src/server.mjs', url: 'http://127.0.0.1:4181/desk', reuseExistingServer: false, timeout: 30_000}
})

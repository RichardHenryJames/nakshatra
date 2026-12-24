import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 4,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    // The opening and entrance animations are skipped, except where a test turns motion back on.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: /app\.spec\.ts/ },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 820 } }, testMatch: /app\.spec\.ts/ },
    { name: 'layout', testMatch: /(layout|sharpness|contrast)\.spec\.ts/ },
    { name: 'server', use: { ...devices['Pixel 7'], baseURL: 'http://localhost:4174' }, testMatch: /(backup|ask)\.spec\.ts/ },
    { name: 'electron', testMatch: /electron\.spec\.ts/ },
  ],
  webServer: [
    { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: false, timeout: 120_000 },
    {
      command: 'npx vite build --outDir dist-sync --logLevel error && node tests/e2e/sync-server.mjs',
      url: 'http://localhost:4174', env: { VITE_SYNC_ENDPOINT: '/api', VITE_AI_ENDPOINT: '/api' }, reuseExistingServer: false, timeout: 180_000,
    },
  ],
});

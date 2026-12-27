import { defineConfig } from '../e2e/node_modules/@playwright/test/index.mjs';

const executablePath = process.env.PW_CHROMIUM_PATH;
const phone = { browserName: 'chromium', isMobile: true, hasTouch: true, reducedMotion: 'reduce' };
export default defineConfig({
  testDir: '.',
  testMatch: '**/*.e2e.mjs',
  timeout: 120_000,
  expect: { timeout: 25_000 },
  use: {
    baseURL: process.env.QA_URL || 'http://127.0.0.1:4179/',
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'phone', use: { ...phone, viewport: { width: 390, height: 844 } } },
    { name: 'small', use: { ...phone, viewport: { width: 360, height: 640 } } },
  ],
});

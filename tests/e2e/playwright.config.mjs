import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL('../..', import.meta.url));
const baseURL = 'http://localhost:4173/';
// Cloud containers ship Chromium at /opt/pw-browsers/chromium, a different build from the one this Playwright pins:
// use it when present (or PW_CHROMIUM_PATH), so `npx playwright test` works everywhere without a local wrapper config.
const exe = process.env.PW_CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const chromiumPhone = { browserName: 'chromium', deviceScaleFactor: 3, isMobile: true, hasTouch: true, ...(exe ? { launchOptions: { executablePath: exe } } : {}) };

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.e2e\.mjs$/,
  fullyParallel: true,
  timeout: 120_000,
  expect: { timeout: 8_000 },
  reporter: 'list',
  // Reduced motion: the game shortens its animations to 1 ms, so idle loops (the breathing Play button) hold still for taps.
  use: { baseURL, actionTimeout: 12_000, trace: 'retain-on-failure', reducedMotion: 'reduce' },
  projects: [
    { name: 'phone', use: { ...chromiumPhone, viewport: { width: 390, height: 844 } } },
    { name: 'small', use: { ...chromiumPhone, viewport: { width: 360, height: 640 } } },
    // the lead (2026-12-27): 360×740 too, where the raid render loop hid Roll under the GO bar and 360×640 didn't show it
    { name: 'small740', use: { ...chromiumPhone, viewport: { width: 360, height: 740 } } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    cwd: root,
    url: baseURL,
    timeout: 240_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3_000 },
  },
});

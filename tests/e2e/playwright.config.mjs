import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL('../..', import.meta.url));
const baseURL = 'http://localhost:4173/';
const chromiumPhone = { browserName: 'chromium', deviceScaleFactor: 3, isMobile: true, hasTouch: true };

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
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    cwd: root,
    url: baseURL,
    timeout: 240_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3_000 },
  },
});

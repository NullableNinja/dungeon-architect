// K1, M1 (docs/99): the Defense shift's own e2e, against its isolated build (dist-shift, `npm run build:shift`), at the
// portrait widths the lead asked for: 320, 360 (Q3's QA size), 390 and 430. Run (after `cd tests/e2e && npm ci`, as the live e2e):
// cd tests/e2e && npm run shift   (or: npx playwright test -c tests/e2e/shift/playwright.config.mjs from tests/e2e)
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@playwright/test';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const port = Number(process.env.SHIFT_PORT || 4872);
const baseURL = `http://localhost:${port}/`;
const devPort = Number(process.env.SHIFT_DEV_PORT || 4873);
const pagesPort = Number(process.env.SHIFT_PAGES_PORT || 4874); // pages.shift.mjs: the live build and the shift in a Pages layout // the Test Lab is dev only: acceptance.shift.mjs runs on the dev server
const exe = process.env.PW_CHROMIUM_PATH || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const phone = { browserName: 'chromium', deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...(exe ? { launchOptions: { executablePath: exe } } : {}) };

export default defineConfig({
  testDir: '.',
  testMatch: /.*\.shift\.mjs$/, // not *.e2e.mjs: the live suite (tests/e2e) never runs these
  fullyParallel: true,
  timeout: 180_000,
  expect: { timeout: 8_000 },
  reporter: 'list',
  use: { baseURL, actionTimeout: 12_000, trace: 'off', reducedMotion: 'reduce' },
  projects: [
    { name: 'w320', use: { ...phone, viewport: { width: 320, height: 640 } } },
    { name: 'w360', use: { ...phone, viewport: { width: 360, height: 740 } } }, // Q3's QA size
    { name: 'w390', use: { ...phone, viewport: { width: 390, height: 844 } } },
    { name: 'w430', use: { ...phone, viewport: { width: 430, height: 932 } } },
  ],
  webServer: [
    { command: `npm run build:shift && npx vite preview --config vite.shift.config.ts --port ${port} --strictPort`, cwd: root, url: baseURL, timeout: 240_000, reuseExistingServer: true },
    { command: `npx vite --config vite.shift.config.ts --port ${devPort} --strictPort`, cwd: root, url: `http://localhost:${devPort}/shift.html`, timeout: 120_000, reuseExistingServer: true },
    { command: `node tests/e2e/shift/pages-layout.mjs ${pagesPort}`, cwd: root, url: `http://localhost:${pagesPort}/dungeon-architect/shift/`, timeout: 240_000, reuseExistingServer: true },
  ],
});

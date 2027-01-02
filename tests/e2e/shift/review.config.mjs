// K1, M8: the review capture's own config (not part of the shift suite; `*.shift.mjs` only runs there). It reuses a
// preview server already serving the build to capture, so the label is that build's:
//   git worktree add --detach <dir> <sha> && cd <dir> && npm run build:shift && npx vite preview --config vite.shift.config.ts --port 4872 &
//   cd tests/e2e && REVIEW_SHOTS=<folder> npx playwright test -c shift/review.config.mjs
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: '.', testMatch: /review\.capture\.mjs/, timeout: 600_000, workers: 1, reporter: 'list',
  use: { launchOptions: { executablePath: '/opt/pw-browsers/chromium' }, baseURL: 'http://localhost:4872/', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, trace: 'off' },
});

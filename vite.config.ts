// @ts-expect-error: Node built-in; this project does not install @types/node (vite.config.ts runs under Node only).
import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
import { serviceWorkerPlugin } from './scripts/sw-precache.mjs'; // v1.0 W8: dist/sw.js (docs/46_PLATFORM.md)
import { artTablePlugin } from './scripts/art-table.mjs'; // v1.0 W8 C10: compact art URL table in builds (docs/46 §6)
import { artLibrarySplitPlugin } from './scripts/art-library-split.mjs'; // A1 bundle size: the art library's lazy parts in builds
import { rawJsonMinPlugin } from './scripts/raw-json-min.mjs'; // K1 bundle pass: `?raw` content JSON ships without whitespace

// Build stamp (Tommy: show the version in Settings so he can tell whether he is on the latest build).
const sha = (() => { try { return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'dev'; } })();
const date = new Date().toISOString().slice(0, 10);

export default defineConfig({
  base: './',
  plugins: [artTablePlugin(), artLibrarySplitPlugin(), rawJsonMinPlugin(), serviceWorkerPlugin()],
  define: { __BUILD_SHA__: JSON.stringify(sha), __BUILD_DATE__: JSON.stringify(date) },
  // Perf audit (docs/32): never inline images into the JS entry as base64 (17 icons were ~60 KB of the critical chunk,
  // which compresses poorly and blocks first paint); they load as ordinary cached files instead.
  build: { assetsInlineLimit: 0 },
  test: { exclude: [...configDefaults.exclude, '.claude/**'] },
});

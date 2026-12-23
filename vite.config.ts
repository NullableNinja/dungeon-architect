import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';
// Perf audit (docs/32): never inline images into the JS entry as base64 (17 icons were ~60 KB of the critical chunk,
// which compresses poorly and blocks first paint); they load as ordinary cached files instead.
export default defineConfig({ base: './', build: { assetsInlineLimit: 0 }, test: { exclude: [...configDefaults.exclude, '.claude/**'] } });

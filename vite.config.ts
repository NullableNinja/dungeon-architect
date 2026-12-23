// @ts-expect-error: Node built-in; this project does not install @types/node (vite.config.ts runs under Node only).
import { execSync } from 'node:child_process';
import { defineConfig } from 'vite';
import { configDefaults } from 'vitest/config';

// Build stamp (Tommy: show the version in Settings so he can tell whether he is on the latest build).
const sha = (() => { try { return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return 'dev'; } })();
const date = new Date().toISOString().slice(0, 10);

export default defineConfig({
  base: './',
  define: { __BUILD_SHA__: JSON.stringify(sha), __BUILD_DATE__: JSON.stringify(date) },
  test: { exclude: [...configDefaults.exclude, '.claude/**'] },
});

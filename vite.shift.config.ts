/**
 * K1, M1 (docs/99): the Defense shift's own build, isolated from the live game. `npm run build:shift` builds shift.html
 * into dist-shift/ for the /shift/ path: none of it reaches the live bundle (vite.config.ts builds index.html only) or
 * the live service worker (no sw plugin here). The Test Lab is dev only (import.meta.env.DEV).
 */
// @ts-expect-error: Node built-in; this project does not install @types/node (the config runs under Node only).
import { renameSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** The page is authored as shift.html (so it never shadows the live index.html); /shift/ serves it as index.html. */
const asIndex = (): Plugin => ({
  name: 'shift-as-index', apply: 'build', enforce: 'post',
  closeBundle() { try { renameSync('dist-shift/shift.html', 'dist-shift/index.html'); } catch { /* already renamed */ } },
});

export default defineConfig({
  base: './',
  plugins: [asIndex()],
  publicDir: false, // not the live game's manifest, icons or service worker
  build: {
    outDir: 'dist-shift',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    rollupOptions: { input: { shift: 'shift.html' } },
  },
});

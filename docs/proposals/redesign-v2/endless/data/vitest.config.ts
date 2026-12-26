import { defineConfig } from 'vitest/config';
// Endless Dungeon prototype data: reads the golden saves through the real engine (no rule changed) and writes ../data.js.
export default defineConfig({ test: { include: ['docs/proposals/redesign-v2/endless/data/extract.ts'], disableConsoleIntercept: true, testTimeout: 120000 } });

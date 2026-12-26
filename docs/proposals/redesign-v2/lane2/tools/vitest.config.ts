import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['docs/proposals/redesign-v2/lane2/tools/*.data.ts'], disableConsoleIntercept: true, testTimeout: 120_000 } });

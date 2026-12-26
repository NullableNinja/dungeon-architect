import { defineConfig } from 'vitest/config';
// Lane 4 data extraction: reads the golden saves through the real engine and writes data/<save>.json for the prototypes.
export default defineConfig({ test: { include: ['docs/proposals/redesign-v2/lane4/data/extract.ts'], disableConsoleIntercept: true } });

import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tools/saves/**/*.ts'],
    exclude: ['tools/saves/vitest.config.ts'],
    disableConsoleIntercept: true,
  },
});

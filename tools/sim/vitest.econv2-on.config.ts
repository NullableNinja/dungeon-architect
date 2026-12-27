/**
 * Q2: the repository's tests with the economy v2 switch forced ON (docs/78 Q2), to see which of today's guards v2
 * trips. Not a gate: today's guards assert today's economy.
 *
 *   npx vitest run --config tools/sim/vitest.econv2-on.config.ts            # the whole suite, switch on
 *   LONG_GUARDS=1 npx vitest run --config tools/sim/vitest.econv2-on.config.ts tests/v10-balance.test.ts
 */
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { fileURLToPath } from 'node:url';
import { configDefaults, defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('../..', import.meta.url));

export default defineConfig({
  test: { root, exclude: [...configDefaults.exclude, '.claude/**'], setupFiles: [`${root}tools/sim/econV2On.setup.ts`] },
});

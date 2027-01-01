/**
 * Q2: the repository's tests with the v0.36.1 demo set on (tools/sim/demoSet.setup.ts; the lead, 2026-12-27).
 *
 *   npx vitest run --config tools/sim/vitest.demo.config.ts
 *   Q2_DEMO=1 LONG_GUARDS=1 npx vitest run --config tools/sim/vitest.demo.config.ts tests/v10-balance.test.ts …
 */
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { fileURLToPath } from 'node:url';
// @ts-ignore -- as above
import { env } from 'node:process';
import { configDefaults, defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('../..', import.meta.url));
export default defineConfig({
  test: { root, exclude: [...configDefaults.exclude, '.claude/**'], setupFiles: [...(env.Q2_FLAT ? [`${root}tools/sim/flatHires.setup.ts`] : []), `${root}tools/sim/demoSet.setup.ts`] },
});

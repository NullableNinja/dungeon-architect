/**
 * Q2: the repository's tests with the switches that ship together forced on: economy v2 and currencyMerge (the lead's
 * gate, 2026-12-26). Today's-economy tests skip themselves (tests/econGate.ts); the economy v2 guards run.
 *
 *   npx vitest run --config tools/sim/vitest.ship.config.ts
 *   LONG_GUARDS=1 npx vitest run --config tools/sim/vitest.ship.config.ts tests/v10-balance.test.ts tests/econv2-guard.test.ts …
 */
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { fileURLToPath } from 'node:url';
// @ts-ignore -- as above
import { env } from 'node:process';
import { configDefaults, defineConfig } from 'vitest/config';

const root = fileURLToPath(new URL('../..', import.meta.url));
export default defineConfig({
  test: { root, exclude: [...configDefaults.exclude, '.claude/**'], setupFiles: [...(env.Q2_FLAT ? [`${root}tools/sim/flatHires.setup.ts`] : []), `${root}tools/sim/shipOn.setup.ts`] },
});

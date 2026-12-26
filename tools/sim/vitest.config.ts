// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Q2_SHIP=1 (Q2, docs/78): every sim run with the switches that ship forced on, economy v2 and currencyMerge
  // (tools/sim/shipOn.setup.ts). The economy v2 grid's run.sh children inherit it from the gate run.
  test: { include: ['tools/sim/**/*.sim.ts'], disableConsoleIntercept: true, setupFiles: env.Q2_SHIP ? ['tools/sim/shipOn.setup.ts'] : [] },
});

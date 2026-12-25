import { it } from 'vitest';
import { REAL_PLAYER, simulatePacing } from '../../src/v04/engine/simulate';

/**
 * docs/65_V1_GAP.md, C4 (report only, change 20261225-claude-v1-gap-001): the first hour of a fresh company under the
 * realistic simulator player. Prints when each of the first dungeons clears, the first win, the longest stall in the
 * first hour and the D1/D2 raid-3 records. Skipped unless V1GAP=1:
 *   V1GAP=1 npx vitest run --config tools/sim/vitest.config.ts tools/sim/v1gap.sim.ts
 * A simulator cannot rate fun; this only says where the walls and the quiet stretches are.
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.V1GAP;
const SEEDS = (process.env.V1GAP_SEEDS ?? 'pace-a,pace-b,pace-c,pace-d').split(',');

it.skipIf(!ON)('v1 gap: the first hour of a fresh company (REAL_PLAYER)', { timeout: 1_800_000 }, () => {
  for (const seed of SEEDS) {
    const r = simulatePacing(seed, 1.5, REAL_PLAYER);
    const clears = Object.fromEntries(Object.entries(r.clearHours).map(([n, h]) => [n, Math.round(h * 60)]));
    const stalls = r.stalls.filter(s => s.at < 1).map(s => `${Math.round(s.at * 60)}m+${Math.round(s.min)}m@D${s.n}`);
    const t = (k: string) => r.trace[k] ?? null;
    console.log(`V1GAP ${JSON.stringify({ seed, firstWinMin: r.firstWinHours === null ? null : Math.round(r.firstWinHours * 60), clearMin: clears, raids90: r.raids, wins90: r.wins,
      stallsFirstHour: stalls, d1r3: t('1:3'), d2r3: t('2:3'), d2r4: t('2:4'), d3r3: t('3:3') })}`);
  }
});

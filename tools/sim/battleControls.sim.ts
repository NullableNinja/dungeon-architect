// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { DEFAULT_STUDY, SINGLE_INCIDENTS, VARIANTS, formatStudy, runStudy } from './battleControls';

const list = (raw: string | undefined, fallback: readonly (string | number)[]) => (raw === undefined ? fallback.map(String) : raw.split(',').map(v => v.trim()).filter(Boolean));
it.skipIf(env.BATTLE_STUDY !== '1')('v0.10 battle controls: stance and incident win-rate deltas per dungeon tier', () => {
  const seeds = list(env.BATTLE_SEEDS, DEFAULT_STUDY.seeds), hours = list(env.BATTLE_HOURS, DEFAULT_STUDY.hours).map(Number);
  const raids = Number(env.BATTLE_RAIDS ?? DEFAULT_STUDY.raids);
  // BATTLE_SINGLES=1 adds one variant per incident (only that incident drawn), for tuning the table's weights.
  const variants = env.BATTLE_SINGLES === '1' ? [...VARIANTS, ...SINGLE_INCIDENTS] : VARIANTS;
  const cells = runStudy({ seeds, hours, raids, variants });
  expect(cells).toHaveLength(hours.length * variants.length);
  mkdirSync('tools/sim/out', { recursive: true });
  writeFileSync(env.BATTLE_OUT ?? 'tools/sim/out/battle-controls.json', `${JSON.stringify(cells, null, 2)}\n`);
  console.log(formatStudy(cells));
}, 3_600_000);

// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { pacingShapes, pairedShapes, withDoorLead } from './boardShapes';

/**
 * v0.12 board shapes (docs/53 §7.1). Skipped unless BOARD_STUDY=1:
 *   BOARD_STUDY=1 [BOARD_PARTS=paired,pacing,door] [BOARD_DEPTHS=4,8] [BOARD_SEEDS=pace-a,...] [BOARD_RAIDS=24] [BOARD_HOURS=20]
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/boardShapes.sim.ts
 * Writes one JSON per part to BOARD_OUT (default tools/sim/out/board).
 */
const list = (raw: string | undefined, fallback: readonly string[]) => (raw ? raw.split(',').map(x => x.trim()).filter(Boolean) : [...fallback]);
const PARTS = list(env.BOARD_PARTS, ['paired', 'pacing']);
const SEEDS = list(env.BOARD_SEEDS, ['pace-a', 'pace-b', 'pace-c', 'pace-d']);
const DEPTHS = list(env.BOARD_DEPTHS, ['4', '8']).map(Number);
const RAIDS = Number(env.BOARD_RAIDS ?? 24);
const OUT = env.BOARD_OUT ?? 'tools/sim/out/board';

it.skipIf(!env.BOARD_STUDY)('v0.12 board shape study', () => {
  mkdirSync(OUT, { recursive: true });
  const save = (name: string, data: unknown) => { writeFileSync(`${OUT}/${name}.json`, `${JSON.stringify(data, null, 1)}\n`); console.log(`${name}: ${JSON.stringify(data).slice(0, 3000)}`); };
  if (PARTS.includes('paired')) for (const n of DEPTHS) save(`paired-d${n}`, pairedShapes(n, SEEDS, RAIDS));
  if (PARTS.includes('door')) for (const lead of list(env.BOARD_LEADS, ['0', '4', '8']).map(Number)) for (const n of DEPTHS) save(`door-${lead}-d${n}`, withDoorLead(lead, () => pairedShapes(n, SEEDS, RAIDS, ['ring', 'run', 'braids', 'switchbacks', 'lanes'])));
  if (PARTS.includes('pacing')) save('pacing', pacingShapes(SEEDS, Number(env.BOARD_HOURS ?? 20)));
  expect(true).toBe(true);
}, 14_400_000);

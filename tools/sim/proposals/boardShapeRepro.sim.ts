// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { mkdirSync, writeFileSync } from 'node:fs';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { expect, it } from 'vitest';
import { isShapeId } from '../../../src/v04/engine/board';
import { dungeonOf } from '../../../src/v04/engine/dungeon';
import { startRaid } from '../../../src/v04/engine/raid';
import { reshapeDungeon } from '../../../src/v04/engine/reshape';
import { encodeSave } from '../../../src/v04/engine/save';
import { readCode } from '../../../src/v04/engine/saveTransfer';
import { REAL_PLAYER, arrange, playRaid } from '../../../src/v04/engine/simulate';
import { midFrontier } from '../balance';

/** Doc 63 §3. `BOARD_REPRO_OFFSET` is the zero-based raid index in `shapeTrial`, not a progression step.
 * BOARD_REPRO=1 BOARD_REPRO_DEPTH=4 BOARD_REPRO_SEED=pace-a BOARD_REPRO_SHAPE=twin \
 * BOARD_REPRO_OFFSET=0 BOARD_REPRO_OUT=/tmp/da-shape-repro \
 * npx vitest run --config tools/sim/vitest.config.ts tools/sim/proposals/boardShapeRepro.sim.ts
 */
it.skipIf(env.BOARD_REPRO !== '1')('exports a paired board shape save-code repro', () => {
  const depth = Number(env.BOARD_REPRO_DEPTH);
  const seed: string | undefined = env.BOARD_REPRO_SEED;
  const shape: string | undefined = env.BOARD_REPRO_SHAPE;
  const raidOffset = Number(env.BOARD_REPRO_OFFSET);
  const out: string | undefined = env.BOARD_REPRO_OUT;
  if (!Number.isSafeInteger(depth) || depth < 1 || !seed?.trim() || !isShapeId(shape) || shape === 'ring'
    || !env.BOARD_REPRO_OFFSET?.trim() || !Number.isSafeInteger(raidOffset) || raidOffset < 0 || !out?.trim()) {
    throw new Error('Set BOARD_REPRO_DEPTH, BOARD_REPRO_SEED, BOARD_REPRO_SHAPE (non-ring), BOARD_REPRO_OFFSET (zero-based), and BOARD_REPRO_OUT.');
  }

  const request = { seed, depth, shape, raidOffset };
  const report = (details: object) => {
    const result = { ...request, ...details };
    mkdirSync(out, { recursive: true });
    writeFileSync(`${out}/repro.json`, `${JSON.stringify(result, null, 2)}\n`);
    console.log(JSON.stringify(result));
  };
  const base = midFrontier(seed, depth, REAL_PLAYER);
  if (!base) {
    report({ status: 'frontier-unavailable', files: [] });
    return;
  }
  const ring = { ...dungeonOf(base, depth), shape: 'ring' as const };
  const comparison = reshapeDungeon(base.seed, ring, 'hq', shape, 'update').d;
  if (comparison.shape !== shape) {
    report({ status: 'shape-unavailable', effectiveShape: comparison.shape, files: [] });
    return;
  }

  const raidCounter = base.counters.raids + raidOffset;
  if (!Number.isSafeInteger(raidCounter)) throw new Error('Raid offset would exceed the save counter’s safe integer range.');
  const raidSeed = `${seed}:raid:${raidCounter}`;
  const codes = [ring, comparison].map(board => {
    // Match `shapeTrial`: the ring is relabeled without redistributing tiles, and each raid starts from the same base.
    const arranged = arrange({
      ...base, raid: null, lastOutcome: null,
      dungeons: base.dungeons.map(d => d.n === depth ? board : d),
      counters: { ...base.counters, raids: raidCounter },
    }, depth);
    const code = encodeSave(arranged);
    const imported = readCode(code);
    if (!imported.ok) throw new Error(`Could not re-import ${board.shape}: ${imported.message}`);
    expect(imported.company.seed).toBe(seed);
    expect(imported.company.counters.raids).toBe(raidCounter);
    expect(imported.company.raid).toBeNull();
    expect(dungeonOf(imported.company, depth)).toEqual(dungeonOf(arranged, depth));
    const opening = startRaid(imported.company, depth).raid;
    expect(opening?.seed).toBe(raidSeed);
    expect(opening).toEqual(startRaid(arranged, depth).raid);
    const original = playRaid(arranged, depth);
    const reloaded = playRaid(imported.company, depth);
    expect(reloaded.company.lastOutcome).toEqual(original.company.lastOutcome);
    expect(reloaded.shape).toEqual(original.shape);
    expect(reloaded.company.gold).toBe(original.company.gold);
    return { name: `${board.shape}.txt`, code };
  });

  mkdirSync(out, { recursive: true });
  for (const { name, code } of codes) writeFileSync(`${out}/${name}`, `${code}\n`);
  report({ status: 'ready', baseRaidCounter: base.counters.raids, raidCounter, raidSeed, files: codes.map(({ name }) => name) });
}, 1_800_000);

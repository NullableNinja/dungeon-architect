// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../../../src/v04/engine/company';
import { decodeSave } from '../../../src/v04/engine/save';
import { createRng } from '../../../src/engine/rng';
import { applyOp, type RemodelOp } from '../../../src/v04/engine/remodel';
import { COMPONENTS, dungeonPermits, exportLayout, permitsSpent, refundOf, stockOf } from '../../../src/v04/engine/franchise';
import { dungeonOf } from '../../../src/v04/engine/dungeon';
import { TRAP_IDS } from '../../../src/v04/engine/types';

/**
 * Vera v0.29: Remodel's trap re-kind (`retrapTile`, v1.0 lead decision 3) in the VERA-14 fuzz: random sequences with
 * re-kinds, buys, removes, fit-outs, resets and codes never create levels, traps, gold or permits.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/retrap.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const open = (f: string): CompanyState => { const c = decodeSave(readFileSync(`tests/fixtures/saves/${f}`, 'utf8')); return { ...c, raid: null, lastOutcome: null }; };

describe.skipIf(!ON)('vera29 trap re-kind', () => {
  it('RK1 fuzz with retrap: no level, trap, gold or permit is created; a re-kind keeps paid, so remove refunds what was paid', () => {
    const rows: Record<string, unknown> = {};
    for (const [f, n] of [['20h.json', 6], ['20h.json', 12], ['v022-40h.json', 20]] as const) {
      const start = { ...open(f), gold: 5_000_000 };
      const d0 = dungeonOf(start, n);
      const mass = (c: CompanyState) => { const d = dungeonOf(c, n); const s = stockOf(d); return d.tiles.reduce((t, x) => t + (x.kind === 'trap' || x.kind === 'minion_room' ? Math.max(0, x.level - (x.fit ?? 0) - 1) : 0), 0) + [...s.minion_room, ...s.trap].reduce((t, v) => t + v - 1, 0); };
      const paidGold = (c: CompanyState) => dungeonOf(c, n).tiles.reduce((t, x) => t + refundOf(x).gold, 0);
      const m0 = mass(start), g0 = start.gold, r0 = paidGold(start);
      let worst = { mass: -Infinity, gold: -Infinity, permits: -Infinity }, applied = 0, retraps = 0;
      for (let k = 0; k < 300; k++) {
        const rng = createRng('vera29-retrap', `${f}:${n}:${k}`);
        let c: CompanyState = start;
        for (let step = 0; step < 25; step++) {
          const size = dungeonOf(c, n).tiles.length, slot = () => 1 + Math.floor(rng.nextFloat() * (size - 1));
          const roll = rng.nextFloat();
          const traps = dungeonOf(c, n).tiles.map((t, i) => (t.kind === 'trap' ? i : -1)).filter(i => i >= 0);
          const op: RemodelOp = roll < 0.35 && traps.length ? { op: 'retrap', slot: traps[Math.floor(rng.nextFloat() * traps.length)]!, trap: TRAP_IDS[Math.floor(rng.nextFloat() * TRAP_IDS.length)]! }
            : roll < 0.5 ? { op: 'swap', a: slot(), b: slot() } : roll < 0.68 ? { op: 'buy', id: COMPONENTS[Math.floor(rng.nextFloat() * COMPONENTS.length)]!.id, slot: slot() }
            : roll < 0.85 ? { op: 'remove', slot: slot() } : roll < 0.93 ? { op: 'fit', slot: slot() } : roll < 0.97 ? { op: 'reset' } : { op: 'apply', code: exportLayout(d0) };
          try { c = applyOp(c, n, op); applied++; if (op.op === 'retrap') retraps++; } catch { /* refused */ }
          // gold in hand plus the refund value still in the board can never exceed what we started with
          worst = { mass: Math.max(worst.mass, mass(c) - m0), gold: Math.max(worst.gold, (c.gold + paidGold(c)) - (g0 + r0)), permits: Math.max(worst.permits, permitsSpent(dungeonOf(c, n)) - dungeonPermits(dungeonOf(c, n))) };
        }
      }
      rows[`${f}:D${n}`] = { applied, retraps, ...worst };
      expect(worst.mass).toBeLessThanOrEqual(0); expect(worst.gold).toBeLessThanOrEqual(0); expect(worst.permits).toBeLessThanOrEqual(0);
    }
    log('RK1', rows);
  }, 300_000);
});

// VQ29-06 / VQ-31 (final QA, 2026-12-26): Special Projects run where the crew works (the deepest staffed dungeon, by
// design: a cleared branch has no boss crew to fight), and Overtime's pay stays finite.
import { describe, expect, it } from 'vitest';
import { bestDungeon, floorPay } from '../src/v04/engine/projects';
import type { CompanyState } from '../src/v04/engine/company';

const crew = { uid: 'm1' };
const dungeon = (n: number, cleared: boolean) => ({ n, cleared, bosses: { mini: ['m1'], mid: [], final: [] } });
const company = (ds: ReturnType<typeof dungeon>[]) => ({ dungeons: ds, monsters: [crew], division: 'hq' }) as unknown as CompanyState;

describe('VQ29-06: Special Projects use the deepest staffed dungeon', () => {
  it('picks the deepest dungeon with a crew in its boss rooms, cleared or not', () => {
    expect(bestDungeon(company([dungeon(1, true), dungeon(2, true), dungeon(3, false)]))).toBe(3);
  });
});
describe('VQ-31: Overtime floor pay stays finite', () => {
  it('pays finite souls and bones far past the save ceiling', () => {
    for (const n of [200, 1000, 3200, 5000]) {
      const p = floorPay(n, 10);
      expect(Number.isFinite(p.souls)).toBe(true);
      expect(Number.isFinite(p.bones)).toBe(true);
    }
  });
});

// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ECON_V2, deepestOpen } from '../src/v04/engine/econV2';
import { decodeSave } from '../src/v04/engine/save';
import { addXp } from '../src/v04/engine/actions';
import { playRaid } from '../src/v04/engine/simulate';
import { LADDER, crewGradeAt, gearGradeAt, ladderHoursToMatchNext, ladderLevelHours, ladderLevelPrice, ladderSoftWall, ladderTakings, levelCapAt, magnitudePot, rankCapAt } from '../src/v04/engine/econV2';

// Economy v2 proposal, the magnitude ladder (docs/70 §3.6): pure tables; nothing in the shipped game reads them yet.
describe('magnitude ladder (docs/70 §3.6)', () => {
  it('pays hundreds at D1, ×100 to D3, then ×1,000 a dungeon to D13', () => {
    expect(magnitudePot(1)).toBeCloseTo(150, 6);
    expect(magnitudePot(2) / magnitudePot(1)).toBeCloseTo(100, 6);
    expect(magnitudePot(3)).toBeCloseTo(1.5e6, 0);
    expect(magnitudePot(5)).toBeCloseTo(1.5e12, -6);
    for (let n = 4; n <= 13; n++) expect(magnitudePot(n) / magnitudePot(n - 1)).toBeCloseTo(1000, 6);
  });
  it('every value stays finite and under 1e300 to D1000, with room for 50 orders of levels and partners', () => {
    for (let n = 1; n <= 1000; n++) {
      const p = magnitudePot(n);
      expect(Number.isFinite(p)).toBe(true);
      expect(p).toBeLessThan(1e250);
      expect(magnitudePot(n + 1)).toBeGreaterThan(p);
      expect(Number.isFinite(ladderTakings(n, 500))).toBe(true);
      expect(Number.isFinite(ladderLevelPrice(n, ladderSoftWall(n) + 50))).toBe(true);
    }
  });
  it('levelling is seamless: one price step for every level, past the soft wall too', () => {
    for (const n of [1, 5, 13, 40]) {
      const wall = ladderSoftWall(n);
      for (let l = 1; l < wall + 200; l++) expect(ladderLevelPrice(n, l + 1) / ladderLevelPrice(n, l)).toBeCloseTo(LADDER.growth, 9);
    }
  });
  it('the soft wall: below it a level costs under an hour, past it each level costs more, ×1.1 a level', () => {
    for (const n of [1, 5, 13, 40, 200]) {
      const wall = ladderSoftWall(n);
      expect(wall).toBe(40); // scale-free: the same level in every dungeon
      expect(ladderLevelHours(n, wall - 1)).toBeLessThanOrEqual(LADDER.wallHours);
      expect(ladderLevelHours(n, wall)).toBeGreaterThan(LADDER.wallHours);
      expect(ladderLevelHours(n, wall + 24)).toBeGreaterThan(9); // two dozen levels on, about 10 h a level
    }
  });
  it('levelling on never beats moving on: matching what the next dungeon adds costs ≥ 20 h of income at every depth (it clears in ~1 h)', () => {
    for (let n = 1; n <= 200; n++) expect(ladderHoursToMatchNext(n)).toBeGreaterThanOrEqual(20);
  });
  it('caps and grades by the deepest dungeon open', () => {
    expect([1, 2, 3, 6, 7, 13, 17].map(levelCapAt)).toEqual([15, 30, 45, 90, 100, 160, 200]);
    expect([1, 2, 3, 5, 7, 13].map(rankCapAt)).toEqual([2, 2, 3, 4, 5, 8]);
    expect([1, 3, 5, 7, 9, 11, 13, 40].map(crewGradeAt)).toEqual([0, 1, 2, 3, 4, 5, 5, 5]);
    expect([1, 3, 5, 7, 9, 11, 13, 40].map(gearGradeAt)).toEqual([0, 1, 2, 3, 4, 5, 6, 6]);
  });
});

// Old saves under the caps (docs/70 §3.6.6): nothing is lowered or deleted; a level above the new cap waits for it.
describe('golden saves with the ladder caps on (docs/70 §3.6.6)', () => {
  const dir = 'tests/fixtures/saves';
  const files = (readdirSync(dir) as string[]).filter(f => f.endsWith('.json')).sort();
  it('load, keep every level and rank, never climb past a cap they are already over, and still raid', () => {
    const saved = { ...ECON_V2 };
    Object.assign(ECON_V2, { caps: true });
    try {
      for (const f of files) {
        const c = decodeSave(readFileSync(`${dir}/${f}`, 'utf8'));
        const cap = levelCapAt(deepestOpen(c.dungeons));
        const before = new Map(c.monsters.map(m => [m.uid, m.level]));
        const after = addXp(c, c.monsters.map(m => m.uid), 1e12);
        for (const m of after.monsters) {
          const was = before.get(m.uid)!;
          expect(m.level).toBeGreaterThanOrEqual(was); // never lowered
          expect(m.level).toBeLessThanOrEqual(Math.max(was, cap)); // never past the cap
        }
        expect(after.rank).toBe(c.rank);
        const frontier = c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.at(-1)!.n;
        if (!c.raid) expect(() => playRaid(c, frontier, () => {})).not.toThrow();
      }
    } finally { Object.assign(ECON_V2, saved); }
  });
});

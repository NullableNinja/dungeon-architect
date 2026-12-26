import { afterEach, describe, expect, it } from 'vitest';
import { ECON_V2, tierStep } from '../src/v04/engine/econV2';
import { RAID, raidPot, ticketGold, potStep } from '../src/v04/engine/data05';
import { BRANCH, branchBase } from '../src/v04/engine/branchRules';
import { finiteCap } from '../src/v04/engine/finite';

// Economy v2 proposal (docs/70): the flag ships OFF, and off it is today's formula exactly.
const saved = { ...ECON_V2 };
afterEach(() => { Object.assign(ECON_V2, saved); });

describe('economy v2 flag (docs/70)', () => {
  it('ships off', () => { expect(ECON_V2.enabled).toBe(false); });
  it('off: the pot, tickets and branch base are today\'s growth^(n − 1) at every depth', () => {
    for (const n of [1, 2, 4, 5, 9, 30, 200]) {
      expect(potStep(n)).toBe(RAID.potDungeonGrowth ** (n - 1));
      expect(raidPot(n, 1, false)).toBe(finiteCap(Math.round(RAID.potBase * RAID.potDungeonGrowth ** (n - 1))));
      expect(ticketGold(n)).toBe(Math.round(RAID.ticketBase * RAID.potDungeonGrowth ** (n - 1)));
      expect(branchBase(n)).toBeCloseTo(BRANCH.base * BRANCH.growth ** (n - 1), 6);
    }
  });
  it('on: D1–D4 unchanged, then the late growth a dungeon', () => {
    Object.assign(ECON_V2, { enabled: true, potLateGrowth: 1.9, branchLateGrowth: 2 });
    for (const n of [1, 2, 3, 4]) expect(potStep(n)).toBe(RAID.potDungeonGrowth ** (n - 1));
    expect(potStep(5) / potStep(4)).toBeCloseTo(1.9, 9);
    expect(potStep(12) / potStep(11)).toBeCloseTo(1.9, 9);
    expect(branchBase(9) / branchBase(8)).toBeCloseTo(2, 9);
    expect(tierStep(10, 1.42, 1.9)).toBeCloseTo(1.42 ** 3 * 1.9 ** 6, 6);
    expect(Number.isFinite(raidPot(200, 10, true))).toBe(true);
  });
});

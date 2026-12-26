import { afterEach, describe, expect, it } from 'vitest';
import { ECON_V2, ladderFactor, magStep } from '../src/v04/engine/econV2';
import { promoteFee } from '../src/v04/engine/roster';
import { RAID, raidPot, ticketGold, potStep } from '../src/v04/engine/data05';
import { BRANCH, branchBase } from '../src/v04/engine/branchRules';
import { finiteCap } from '../src/v04/engine/finite';
import { V2_ACTIVE } from './econGate';

// Economy v2 proposal (docs/70): the flag ships OFF, and off it is today's formula exactly.
const saved = { ...ECON_V2 };
afterEach(() => { Object.assign(ECON_V2, saved); });

describe('economy v2 flag (docs/70)', () => {
  it.skipIf(V2_ACTIVE)('ships off', () => { expect(ECON_V2.enabled).toBe(false); });
  it.skipIf(V2_ACTIVE)('off: the pot, tickets and branch base are today\'s growth^(n − 1) at every depth', () => {
    for (const n of [1, 2, 4, 5, 9, 30, 200]) {
      expect(potStep(n)).toBe(RAID.potDungeonGrowth ** (n - 1));
      expect(raidPot(n, 1, false)).toBe(finiteCap(Math.round(RAID.potBase * RAID.potDungeonGrowth ** (n - 1))));
      expect(ticketGold(n)).toBe(Math.round(RAID.ticketBase * RAID.potDungeonGrowth ** (n - 1)));
      expect(branchBase(n)).toBeCloseTo(BRANCH.base * BRANCH.growth ** (n - 1), 6);
    }
  });
  it('on (E1b option C): every dungeon step is the magnitude step: ×100, ×100, ×1,000 to D13, then ×10', () => {
    ECON_V2.enabled = true;
    expect(potStep(1)).toBe(1);
    expect(potStep(2)).toBeCloseTo(100, 6);
    expect(potStep(3)).toBeCloseTo(1e4, 4);
    expect(potStep(4) / potStep(3)).toBeCloseTo(1000, 6);
    expect(potStep(13) / potStep(12)).toBeCloseTo(1000, 6);
    expect(potStep(14) / potStep(13)).toBeCloseTo(10, 6);
    expect(branchBase(9) / branchBase(8)).toBeCloseTo(1000, 6);
    expect(raidPot(1, 1, false)).toBe(RAID.potBase); // Dungeon 1 keeps today's numbers
    expect(Number.isFinite(raidPot(200, 10, true))).toBe(true);
  });
  it.skipIf(V2_ACTIVE)('sinks on the ladder (doc 70 §3.6.3): ×1 off; on, the Merger fee keys to the deepest dungeon open', () => {
    expect(ladderFactor(9)).toBe(1);
    const c = { rank: 3, milestones: {}, dungeons: [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }] };
    const off = promoteFee(c, 'common');
    ECON_V2.enabled = true;
    expect(ladderFactor(4)).toBeCloseTo(magStep(4) / 1.42 ** 3, 6);
    expect(promoteFee(c, 'common') / off / ladderFactor(4)).toBeCloseTo(1, 2); // the base fee is rounded
    expect(promoteFee({ rank: 1 }, 'common')).toBeGreaterThan(0); // the handbook's call, without dungeons
  });
});

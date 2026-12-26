// Package C rules batch 1 (docs/proposals/pkg-C §3, §7; C2 §3.1 and §8): Branch Offices numbers, supervisor promotions,
// the 30-minute in-tray and the save migration. Run with the switch on (`EMPIRE_RULES.branches`), restored afterwards.
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { addXp } from '../src/v04/engine/actions';
import { BRANCH, EMPIRE_RULES, branchBase, branchHirePrice, branchLevelPrice, branchMilestones, branchTakings, gradePrice, trayPayHours } from '../src/v04/engine/branchRules';
import { branchRate, gradeOf, gradeWaiting, levelAllPlan, levelStep, migrateBranches, promoteBranch } from '../src/v04/engine/branches';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { managerCost, managerLevelCost } from '../src/v04/engine/data05';
import { claimIncome, dungeonOf, hireManager, levelUpManager, pendingIncome } from '../src/v04/engine/dungeon';
import { decodeSave } from '../src/v04/engine/save';
import { V2_ACTIVE } from './econGate';

const H = 3_600_000;
const saved = { ...EMPIRE_RULES };
beforeEach(() => { Object.assign(EMPIRE_RULES, { branches: true, trayHours: 0.5 }); });
afterEach(() => { Object.assign(EMPIRE_RULES, saved); });
const load = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8') as string);
/** A company with dungeons 1..n cleared and a supervisor at `level` (grade `grade`) in dungeon `at`. */
function branch(at: number, level: number, grade = 0, cleared = at): CompanyState {
  const c = newCompany('pkgc-branch');
  const d0 = c.dungeons[0]!;
  const dungeons = Array.from({ length: cleared + 1 }, (_, i) => ({ ...d0, n: i + 1, cleared: i < cleared, lastClaim: 0, ...(i + 1 === at ? { manager: { level, ...(grade ? { grade } : {}) } } : {}) }));
  return { ...c, gold: 1e15, dungeons, lastActive: 0 };
}

describe('the C2 numbers (§8), on the D8 ladder of C2 §3.2', () => {
  it.skipIf(V2_ACTIVE)('base takings 3 × 1.42^(n−1), level price base × 0.25 h × 1.06^(L−1), hire 5 × the level-15 price', () => {
    expect(branchBase(1)).toBe(3);
    expect(Math.round(branchBase(8))).toBe(35);
    expect(branchLevelPrice(8, 1)).toBe(9);
    expect(branchLevelPrice(8, 10)).toBe(15);
    expect(branchHirePrice(8)).toBe(99);
    expect(managerCost(8)).toBe(branchHirePrice(8)); // the engine's hire reads the branch price under the rules
    expect(managerLevelCost(8, 24)).toBe(branchLevelPrice(8, 24));
  });
  it.skipIf(V2_ACTIVE)('takings are linear in level, ×2 at 25, 50, 100 (speed) and 200…500, ×2 a grade', () => {
    expect(Math.round(branchTakings(8, 10))).toBe(349);
    expect(Math.round(branchTakings(8, 25, 1))).toBe(3493);
    expect(Math.round(branchTakings(8, 50, 1))).toBe(13970);
    expect(Math.round(branchTakings(8, 100, 2))).toBe(111761);
    expect([24, 25, 50, 100, 200, 500].map(branchMilestones)).toEqual([0, 1, 2, 3, 4, 7]);
    expect(gradePrice(8, 25, 0)).toBe(Math.round(BRANCH.gradeHours * branchTakings(8, 25, 0)));
  });
});

describe('promotions (grades) and the bulk rule', () => {
  it.skipIf(V2_ACTIVE)('a promotion waits at its gate, doubles the takings, costs 45 min of them, and levels stop until it is bought', () => {
    const c = branch(8, 25);
    const d = dungeonOf(c, 8);
    expect(gradeWaiting(d)).toBe(true);
    expect(levelStep(8, 0)(c)).toBeNull(); // Next / Max never level past a waiting promotion
    const before = branchRate(c, d);
    const up = promoteBranch(c, 8, 0);
    expect(gradeOf(dungeonOf(up, 8))).toBe(1);
    expect(c.gold - up.gold).toBe(gradePrice(8, 25, 0));
    expect(branchRate(up, dungeonOf(up, 8))).toBeCloseTo(2 * before, 6);
    expect(levelStep(8, 0)(up)).not.toBeNull();
    expect(() => promoteBranch(branch(8, 24), 8, 0)).toThrow(/level 25/);
  });
  it.skipIf(V2_ACTIVE)('Level all buys promotions as a 45-minute payback and never outside its window', () => {
    const c = { ...branch(8, 25), gold: 1e6 };
    const plan = levelAllPlan(c, 1, 0);
    expect(plan.promotions).toBe(1);
    for (const b of plan.buys) expect(b.payback).toBeLessThanOrEqual(1);
    expect(levelAllPlan(c, 0.5, 0).promotions).toBe(0); // 45 min > 30 min
  });
});

describe('pay: no staff needed, the 30-minute in-tray', () => {
  it('an unstaffed branch pays the same as a staffed one (added guard)', () => {
    const c = branch(3, 40);
    const staffed: CompanyState = { ...c, dungeons: c.dungeons.map(d => (d.n === 3 ? { ...d, bosses: { ...d.bosses, final: c.monsters.map(m => m.uid) }, staffAtClaim: 3 } : d)) };
    expect(pendingIncome(staffed, dungeonOf(staffed, 3), H).gold).toBe(pendingIncome(c, dungeonOf(c, 3), H).gold);
  });
  it('away pays min(away, 30 min) of takings, monotone and bounded; present time pays in full', () => {
    expect([0, 0.25, 0.5, 1, 8, 30].map(h => trayPayHours(0, h))).toEqual([0, 0.25, 0.5, 0.5, 0.5, 0.5]);
    expect(trayPayHours(2, 5)).toBe(2.5);
    const c = branch(4, 30);
    const rate = branchRate(c, dungeonOf(c, 4)); // takings × the board's synergy bonus
    const at = (h: number) => pendingIncome(c, dungeonOf(c, 4), h * H).gold;
    expect(Math.abs(at(0.25) - rate * 0.25)).toBeLessThanOrEqual(1);
    expect(Math.abs(at(0.5) - rate * 0.5)).toBeLessThanOrEqual(1);
    expect(at(6)).toBe(at(0.5));
    const present = { ...c, lastActive: 6 * H };
    expect(Math.abs(pendingIncome(present, dungeonOf(present, 4), 6 * H).gold - rate * 6)).toBeLessThanOrEqual(1);
    // Collecting often pays the same as collecting once (A-04, the in-tray with a present player).
    let often: CompanyState = present; for (let k = 1; k <= 6; k++) often = claimIncome({ ...often, lastActive: k * H }, 4, k * H, addXp);
    const once = claimIncome(present, 4, 6 * H, addXp);
    expect(Math.abs(often.gold - once.gold)).toBeLessThanOrEqual(1);
  });
});

describe('the save migration: supervisor levels become branch levels at equal or better takings', () => {
  it('every golden save keeps (or raises) every supervisor’s takings, and migrates once', () => {
    for (const name of ['1h', '3h', '8h', '20h']) {
      Object.assign(EMPIRE_RULES, { branches: false });
      const c = load(name); // loaded as an older save would be, before the rules
      const before = c.dungeons.map(d => (d.manager ? branchRate(c, d) : 0));
      Object.assign(EMPIRE_RULES, { branches: true });
      expect(load(name).dungeons.map(d => d.manager?.level)).toEqual(migrateBranches(c).dungeons.map(d => d.manager?.level)); // decodeSave migrates on load
      const m = migrateBranches(c);
      expect((m as CompanyState & { branchRules?: number }).branchRules).toBe(1);
      m.dungeons.forEach((d, i) => { if (d.manager && !('interim' in d.manager)) { expect(branchRate(m, d), `${name} D${d.n}`).toBeGreaterThanOrEqual(before[i]! * 0.999); expect(branchRate(m, d), `${name} D${d.n} (no windfall)`).toBeLessThanOrEqual(before[i]! * 1.1); } });
      expect(migrateBranches(m)).toBe(m);
    }
  });
  it('a new company under the rules is never migrated (it carries the marker from its first load)', () => {
    const fresh = hireManager({ ...branch(2, 0, 0, 2), dungeons: branch(2, 0, 0, 2).dungeons.map(d => ({ ...d, manager: null })), branchRules: 1 } as CompanyState, 1, 0);
    const lv = levelUpManager(fresh, 1);
    expect(migrateBranches(lv)).toBe(lv);
  });
});

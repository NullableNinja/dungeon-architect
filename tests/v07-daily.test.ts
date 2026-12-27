import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { hire, mergeItems, grantItem } from '../src/v04/engine/actions';
import { addTrap, claimIncome, dungeonOf, hireManager, upgradeTile } from '../src/v04/engine/dungeon';
import { addXp } from '../src/v04/engine/actions';
import { openChest } from '../src/v04/engine/treasury';
import { fileDowned } from '../src/v04/engine/album';
import { bump } from '../src/v04/engine/lifetime';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import {
  DAILY_REWARD, OBJECTIVE_KINDS, TARGETS, claimObjective, claimableCount, claimedCount, counterFor, eligibleKinds, ensureDaily, isDateKey,
  localDateKey, objectiveDone, objectiveProgress, previousDay, rollObjectives, type DailyObjective,
} from '../src/v04/engine/daily';

const H = 3_600_000;
/** Push every objective's counter past its target. */
function finishAll(c: CompanyState): CompanyState {
  for (const o of c.daily!.objectives) {
    if (o.kind === 'down') c = fileDowned(c, Array.from({ length: o.target }, () => ({ look: 'knight_a_01', classId: 'knight' as const })));
    else if (o.kind === 'down_class') c = fileDowned(c, Array.from({ length: o.target }, () => ({ look: `${o.classId}_a_01`, classId: o.classId! })));
    else c = bump(c, ({ win: 'raidsWon', upgrade: 'upgrades', hire: 'hires', merge: 'merges', chest: 'chestsOpened', collect: 'collects', traps: 'trapHits' } as const)[o.kind], o.target);
  }
  return c;
}
const claimAll = (c: CompanyState) => c.daily!.objectives.reduce((x, _, i) => claimObjective(x, i), c);
const managed = (): CompanyState => { const c = newCompany('daily-m', 0); return hireManager({ ...c, gold: 1e6, rank: 3, dungeons: c.dungeons.map(d => ({ ...d, cleared: true })) }, 1, 0); };

describe('dates', () => {
  it('formats local days and steps back across months and years', () => {
    expect(localDateKey(new Date(2026, 11, 22, 23, 59))).toBe('2026-12-22');
    expect(localDateKey(new Date(2027, 0, 3, 0, 1))).toBe('2027-01-03');
    expect(previousDay('2027-01-01')).toBe('2026-12-31');
    expect(previousDay('2028-03-01')).toBe('2028-02-29');
    expect(isDateKey('2026-12-22')).toBe(true);
    expect(isDateKey('12/22/2026')).toBe(false);
    expect(() => ensureDaily(newCompany('x'), 'today')).toThrow(/date/);
  });
});

describe('rolling the briefing', () => {
  it('rolls three different objectives deterministically from the seed and the date', () => {
    const c = managed();
    const a = rollObjectives(c, '2026-12-22'), b = rollObjectives(c, '2026-12-22');
    expect(a).toEqual(b);
    expect(a.length).toBe(3);
    expect(new Set(a.map(o => o.kind)).size).toBe(3);
    for (const o of a) {
      expect(OBJECTIVE_KINDS).toContain(o.kind);
      expect(o.target).toBeGreaterThanOrEqual(TARGETS[o.kind][0]);
      expect(o.target).toBeLessThanOrEqual(TARGETS[o.kind][1]);
      if (o.kind === 'down_class') expect(o.classId).toBeTruthy();
    }
    const days = Array.from({ length: 30 }, (_, i) => JSON.stringify(rollObjectives(c, `2027-01-${String(i + 1).padStart(2, '0')}`).map(o => [o.kind, o.target])));
    expect(new Set(days).size).toBeGreaterThan(10);
    expect(JSON.stringify(rollObjectives({ ...c, seed: 'other' }, '2026-12-22'))).not.toBe(JSON.stringify(a));
  });
  it('only offers merges after the Blacksmith and collects with a supervisor', () => {
    expect(eligibleKinds(newCompany('e'))).not.toContain('merge');
    expect(eligibleKinds(newCompany('e'))).not.toContain('collect');
    expect(eligibleKinds(managed())).toEqual([...OBJECTIVE_KINDS]);
    for (let day = 1; day <= 28; day++) for (const o of rollObjectives(newCompany('e'), `2027-02-${String(day).padStart(2, '0')}`)) expect(['merge', 'collect']).not.toContain(o.kind);
  });
  it('snapshots the counters, so earlier work does not count', () => {
    let c = fileDowned(newCompany('snap'), Array.from({ length: 50 }, () => ({ look: 'knight_a_01', classId: 'knight' as const })));
    c = ensureDaily(c, '2026-12-22');
    for (const o of c.daily!.objectives) { expect(o.base).toBe(counterFor(c, o)); expect(objectiveProgress(c, o)).toBe(0); }
    expect(ensureDaily(c, '2026-12-22')).toBe(c);
  });
});

describe('counters at their call sites', () => {
  it('counts hires, upgrades, traps built, merges, paid chests and collects', () => {
    let c: CompanyState = { ...managed(), gold: 1e9, gems: 1e6 };
    c = hire(c, 0);
    expect(c.stats.hires).toBe(1);
    const d = dungeonOf(c, 1);
    const room = d.tiles.findIndex(t => t.kind === 'minion_room'), corridor = d.tiles.findIndex(t => t.kind === 'corridor');
    c = addTrap(upgradeTile(c, 1, room), 1, corridor, 'spikes');
    expect(c.stats.upgrades).toBe(2);
    c = openChest(c, 'supply').company;
    c = openChest(c, 'rare', { free: true }).company;
    expect(c.stats.chestsOpened).toBe(1);
    for (let i = 0; i < 3; i++) c = grantItem(c, 'placeholder_wooden_sword', 'common');
    const target = c.inventory.filter(i => i.defId === 'placeholder_wooden_sword')[0]!.uid;
    c = mergeItems(c, target);
    expect(c.stats.merges).toBe(1);
    c = claimIncome(c, 1, 2 * H, addXp);
    expect(c.stats.collects).toBe(1);
    c = claimIncome(c, 1, 2 * H, addXp); // nothing to bank: not a collect
    expect(c.stats.collects).toBe(1);
  });
});

describe('claiming', () => {
  it('pays 5 gems per objective, then a free Supply Crate for all three', () => {
    let c = ensureDaily(newCompany('claim'), '2026-12-22');
    expect(() => claimObjective(c, 0)).toThrow(/Not done/);
    c = finishAll(c);
    expect(claimableCount(c)).toBe(3);
    const gold = c.gold, items = c.inventory.length;
    c = claimObjective(c, 0);
    expect(c.gems).toBe(5);
    expect(() => claimObjective(c, 0)).toThrow(/Already/);
    c = claimObjective(claimObjective(c, 1), 2);
    expect(c.gems).toBe(15);
    expect(claimedCount(c)).toBe(3);
    expect(c.inventory.length).toBe(items + 2);
    expect(c.gold).toBe(gold);
    expect(c.daily!.streak).toBe(1);
    expect(c.daily!.lastComplete).toBe('2026-12-22');
    expect(() => claimObjective(c, 3)).toThrow(/No such/);
    expect(() => claimObjective(newCompany('none'), 0)).toThrow(/briefing/);
  });
  it('caps shown progress at the target', () => {
    let c = ensureDaily(newCompany('cap'), '2026-12-22');
    c = finishAll(finishAll(c));
    for (const o of c.daily!.objectives) { expect(objectiveProgress(c, o)).toBe(o.target); expect(objectiveDone(c, o)).toBe(true); }
  });
  // v1.0 readiness #12 (docs/44 §6, Priya's rule 2; re-ruled): a missed day no longer resets the streak (a punch card).
  it('keeps a streak across days, pays +20 gems on the 7th, and a missed day never resets it', () => {
    let c = newCompany('streak');
    let gems = 0;
    for (let day = 1; day <= 7; day++) {
      c = claimAll(finishAll(ensureDaily(c, `2027-01-0${day}`)));
      gems += 3 * DAILY_REWARD.perObjective;
      expect(c.daily!.streak).toBe(day);
    }
    expect(c.gems).toBe(gems + DAILY_REWARD.streakGems);
    c = ensureDaily(c, '2027-01-08');
    expect(c.daily!.streak).toBe(7);
    c = ensureDaily(c, '2027-01-10'); // skipped the 8th and 9th
    expect(c.daily!.streak).toBe(7);
    c = claimAll(finishAll(c));
    expect(c.daily!.streak).toBe(8);
  });
});

describe('save repair', () => {
  it('round-trips the briefing and drops a malformed one', () => {
    const c = ensureDaily(newCompany('save'), '2026-12-22');
    expect(decodeSave(encodeSave(c))).toEqual(c);
    const wrap = (daily: unknown, extra: Record<string, unknown> = {}) => decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: { ...c, daily, ...extra } }));
    expect(wrap(null).daily).toBeNull();
    expect(wrap({ ...c.daily, date: 'yesterday' }).daily).toBeNull();
    expect(wrap({ ...c.daily, objectives: [{ kind: 'dance', target: 1, base: 0 }] }).daily).toBeNull();
    const bad = wrap({ ...c.daily, claimed: 'yes', streak: -3, lastComplete: 7 }).daily!;
    expect(bad.claimed).toEqual([false, false, false]);
    expect(bad.streak).toBe(0);
    expect(bad.lastComplete).toBeNull();
    const { daily: _d, stats: _s, ...old } = c;
    const repaired = decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: { ...old, counters: { ...c.counters, raidsWon: 4 } } }));
    expect(repaired.daily).toBeNull();
    expect(repaired.stats).toEqual({ heroesDowned: 0, heroesDownedByClass: {}, raidsWon: 4, upgrades: 0, hires: 0, merges: 0, chestsOpened: 0, collects: 0, trapHits: 0 });
    const stats = wrap(c.daily, { stats: { heroesDowned: 'x', hires: 2.5, heroesDownedByClass: { knight: 3, goblin: 2 } } }).stats;
    expect(stats.heroesDowned).toBe(0);
    expect(stats.hires).toBe(2);
    expect(stats.heroesDownedByClass).toEqual({ knight: 3 });
  });
  it('objective ids are unique and stable for the day', () => {
    const objectives: DailyObjective[] = rollObjectives(newCompany('ids'), '2026-12-22');
    expect(new Set(objectives.map(o => o.id)).size).toBe(3);
    for (const o of objectives) expect(o.id.startsWith('2026-12-22:')).toBe(true);
  });
});

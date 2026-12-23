import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { capacity, dismissTemps, dungeonOf, emptyDesks, hireTemps, newDungeon, postKey, postsOf, station, stationedIn, tempCount, tempsAt } from '../src/v04/engine/dungeon';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from '../src/v04/engine/raid';
import { hire } from '../src/v04/engine/actions';
import { TEMPS, raidPot, tempSalary } from '../src/v04/engine/data05';
import { buildTemps, tempLevel } from '../src/v04/engine/shift';
import { monsterStats } from '../src/v04/engine/stats';
import { decodeSave, encodeSave } from '../src/v04/engine/save';

/** Temp Agency (docs/26_ECONOMY_AUDIT.md §5.3): one tap fills empty desks; temps are weaker, paid per raid, and replaced by hires. */
const withD2 = (c: CompanyState): CompanyState => ({ ...c, dungeons: [...c.dungeons, newDungeon(c.seed, 2)] });
const desks = (c: CompanyState, n: number) => postsOf(dungeonOf(c, n)).reduce((t, p) => t + capacity(dungeonOf(c, n), p, c), 0);
function playOut(c: CompanyState, guard = 400): CompanyState {
  for (let i = 0; i < guard && c.raid; i++) {
    const r = c.raid;
    if (r.stage === 'roll') c = rollDie(c);
    else if (r.stage === 'battle') c = resolveRaidBattle(c);
    else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
    else if (r.stage === 'build') c = chooseBuild(c, 0);
    else if (r.stage === 'memo') c = chooseMemo(c, 0);
    else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
  }
  return c;
}

describe('Temp Agency', () => {
  it('fills every empty desk in one tap and refuses when nothing is empty', () => {
    let c = newCompany('temps');
    const before = emptyDesks(dungeonOf(c, 1), c);
    expect(before).toBe(desks(c, 1) - 3);
    c = hireTemps(c, 1);
    expect(tempCount(dungeonOf(c, 1), c)).toBe(before);
    expect(emptyDesks(dungeonOf(c, 1), c)).toBe(0);
    expect(stationedIn(dungeonOf(c, 1))).toEqual(['m:1', 'm:2', 'm:3']); // temps are not monsters on staff
    expect(c.monsters).toHaveLength(3);
    expect(() => hireTemps(c, 1)).toThrow(/already filled/);
    c = dismissTemps(c, 1);
    expect(tempCount(dungeonOf(c, 1), c)).toBe(0);
  });

  it('can cover only the boss rooms, leaving minion rooms empty', () => {
    let c = hireTemps(withD2(newCompany('temps')), 2, true);
    const d = dungeonOf(c, 2);
    const bossDesks = postsOf(d).filter(p => p.kind === 'boss').reduce((t, p) => t + capacity(d, p, c), 0);
    expect(tempCount(d, c)).toBe(bossDesks);
    expect(postsOf(d).filter(p => p.kind === 'room').every(p => tempsAt(d, p, c) === 0)).toBe(true);
    expect(() => hireTemps(c, 2, true)).toThrow(/already filled/);
    c = hireTemps(c, 2); // the rest of the desks on a second tap
    expect(emptyDesks(dungeonOf(c, 2), c)).toBe(0);
  });

  it('a real hire takes a temp desk automatically', () => {
    let c = hireTemps({ ...withD2(newCompany('temps')), gold: 1e6 }, 2);
    const total = tempCount(dungeonOf(c, 2), c);
    expect(total).toBe(desks(c, 2));
    c = hire(c, 0); // auto-stationed in the newest dungeon
    expect(stationedIn(dungeonOf(c, 2))).toHaveLength(1);
    expect(tempCount(dungeonOf(c, 2), c)).toBe(total - 1);
    const post = postsOf(dungeonOf(c, 2)).find(p => p.kind === 'room')!;
    c = station(c, 2, post, ['m:1']);
    expect(tempsAt(dungeonOf(c, 2), post, c)).toBe(capacity(dungeonOf(c, 2), post, c) - 1);
    expect(emptyDesks(dungeonOf(c, 2), c)).toBe(0);
  });

  it('lets a dungeon staffed only by temps be raided, and temps fight at reduced strength', () => {
    let c = hireTemps(withD2(newCompany('temps')), 2);
    expect(() => startRaid(withD2(newCompany('temps')), 2)).toThrow(/Nobody is stationed/);
    c = startRaid(c, 2);
    expect(c.raid?.dungeon).toBe(2);
    const heart = { kind: 'boss' as const, gate: 'final' as const };
    const [temp] = buildTemps(c, 2, postKey(heart), 0, 1, [], {});
    expect(temp!.id).toBe(`temp:2:${postKey(heart)}:0`);
    expect(temp!.name).toMatch(/^Temp /);
    const hireStats = monsterStats(c, { uid: 'x', type: TEMPS.types[0], level: tempLevel(c), xp: 0, gear: {} });
    expect(temp!.stats.atk).toBeCloseTo(hireStats.atk * TEMPS.strength, 0);
    expect(temp!.stats.hp).toBeCloseTo(hireStats.hp * TEMPS.strength, -1);
    expect(temp!.stats.spd).toBe(hireStats.spd);
  });

  it('pays every temp a salary out of the raid takings, never more than the raid paid, and gives temps no XP', () => {
    let c = hireTemps(withD2(newCompany('temps')), 2);
    const temps = tempCount(dungeonOf(c, 2), c);
    c = playOut(startRaid(c, 2));
    const o = c.lastOutcome!;
    expect(o.temps).toBe(temps);
    const gross = o.gold + o.salary!;
    expect(o.salary).toBe(Math.min(gross, temps * tempSalary(2)));
    expect(o.gold).toBeGreaterThanOrEqual(0);
    expect(c.monsters).toHaveLength(3);
    expect(c.monsters.every(m => m.level === 1)).toBe(true); // the starters guard dungeon 1, not this raid
    expect(tempSalary(2)).toBe(Math.round(raidPot(2, 1, false) * TEMPS.salaryPct / 100));
  });

  it('charges nothing when no temps are on the payroll', () => {
    const c = playOut(startRaid(newCompany('temps'), 1));
    expect(c.lastOutcome!.salary).toBeUndefined();
    expect(c.lastOutcome!.temps).toBeUndefined();
  });

  it('survives a save round trip and repairs bad temp counts', () => {
    const c = hireTemps(newCompany('temps'), 1);
    const back = decodeSave(encodeSave(c))!;
    expect(tempCount(dungeonOf(back, 1), back)).toBe(tempCount(dungeonOf(c, 1), c));
    const broken = { ...c, dungeons: c.dungeons.map(d => ({ ...d, temps: { 'boss:mini': -3, 'boss:mid': Number.NaN, 'boss:final': 99 } })) };
    const fixed = decodeSave(encodeSave(broken))!;
    // Stored counts are capped at the desks the monsters leave free (v0.10-int, Rex fuzz F1: repair now stores the
    // capped count too, so the extra temps go home instead of lingering in the save).
    const free = capacity(dungeonOf(fixed, 1), { kind: 'boss', gate: 'final' }, fixed) - 3;
    expect(dungeonOf(fixed, 1).temps).toEqual(free > 0 ? { 'boss:final': free } : undefined);
    expect(tempsAt(dungeonOf(fixed, 1), { kind: 'boss', gate: 'final' }, fixed)).toBe(free);
  });
});

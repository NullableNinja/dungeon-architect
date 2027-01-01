// H1 fh-h1-023 (M5, docs/103 L-05/L-06; DA-008, 010, 028–031; DESIGN §6.4–6.6, §9, §10): the shared roster.
import { describe, expect, it } from 'vitest';
import { EVOLUTIONS, GEAR_DEFS, ROSTER, TRAINING } from './content';
import { buyTraining, trainingBonus } from './training';
import { bankGear, equip, gearStats, levelGear, mergeGear, unequip } from './blacksmith';
import { hire, hiringBoard, refreshBoard } from './recruit';
import { deposit, evolve, grantXp, levelFromXp, newRoster, setInherit, switchJob, switchForm, xpFor } from './roster';
import { readRoster, serializeRoster } from './save';

const rich = (gold = 1e7) => ({ ...newRoster('t'), gold });

describe('one adventure Gold wallet (L-05)', () => {
  it('Defense, Expeditions and the Guild pay in; each settlement counts once; Revenue is not a field', () => {
    let r = newRoster('t');
    r = deposit(r, { source: 'defense', id: 'shift-1', gold: 100 });
    r = deposit(r, { source: 'expedition', id: 'trip-1', gold: 50, materials: { ore: 2 } });
    r = deposit(r, { source: 'guild', id: 'sortie-1', gold: 25, materials: { thread: 1, ore: 1 } });
    const again = deposit(r, { source: 'guild', id: 'sortie-1', gold: 25 });
    expect(again).toBe(r);
    expect(r.gold).toBe(175);
    expect(r.materials).toEqual({ ore: 3, thread: 1 });
    expect(Object.keys(r)).not.toContain('revenue');
    expect(deposit(r, { source: 'guild', id: 'x', gold: -5 })).toBe(r); // nothing negative
  });
});

describe('one level curve (L-06)', () => {
  it('levels from XP on the shared curve; no XP for content more than 5 levels below', () => {
    expect(levelFromXp(0)).toBe(1); expect(levelFromXp(10)).toBe(2); expect(xpFor(3)).toBe(30);
    let r = newRoster('t');
    const h = r.heroes[0]!.id;
    r = grantXp(r, h, 35, 1);
    expect(r.heroes[0]!.level).toBe(3);
    const before = r;
    expect(grantXp(r, h, 100, r.heroes[0]!.level - ROSTER.xpFloorGap - 1)).toBe(before);
    expect(grantXp(r, h, 100, r.heroes[0]!.level - ROSTER.xpFloorGap).heroes[0]!.xp).toBe(135);
    const m = r.monsters[0]!.id;
    expect(grantXp(r, m, 10, 1).monsters[0]!.xp).toBe(10);
  });
});

describe('training (DA-028/029, DESIGN §6.4)', () => {
  it('ten upgrades a track a cycle; all three complete → one boost and the counters reset; rank r needs r cycles; shared by the faction', () => {
    let r = rich();
    for (let i = 0; i < TRAINING.perTrack; i++) r = buyTraining(r, 'hero', 'atk');
    expect(buyTraining(r, 'hero', 'atk')).toBe(r); // the track is full this cycle
    const mid = trainingBonus(r, 'hero');
    expect(mid.atkPct).toBeCloseTo(TRAINING.perUpgradePct * TRAINING.perTrack);
    for (const t of ['def', 'hp'] as const) for (let i = 0; i < TRAINING.perTrack; i++) r = buyTraining(r, 'hero', t);
    expect(r.training.hero).toMatchObject({ rank: 2, cycle: 0, counts: { atk: 0, def: 0, hp: 0 }, boosts: 1 }); // rank 1 needs 1 cycle
    const after = trainingBonus(r, 'hero');
    expect(after.atkPct).toBeCloseTo(TRAINING.perUpgradePct * TRAINING.perTrack + TRAINING.boostPct);
    expect(trainingBonus(r, 'monster').atkPct).toBe(0); // each faction has its own baseline
    expect(buyTraining({ ...newRoster('t'), gold: 0 }, 'hero', 'atk').training.hero.counts.atk).toBe(0);
  });
});

describe('jobs, mastery, evolution and inheritance (DA-027, 030, 031)', () => {
  it('switch jobs freely outside runs, keeping level and mastery; one inherit slot from a job mastered far enough', () => {
    let r = newRoster('t');
    const h = r.heroes[0]!.id;
    r = { ...r, heroes: r.heroes.map(x => (x.id === h ? { ...x, mastery: { ...x.mastery, stormcaller: ROSTER.inheritAtXp } } : x)) };
    const lvl = r.heroes[0]!.level;
    r = switchJob(r, h, 'warden');
    expect(r.heroes[0]).toMatchObject({ job: 'warden', level: lvl });
    expect(r.heroes[0]!.mastery.stormcaller).toBe(ROSTER.inheritAtXp);
    expect(switchJob(r, h, 'nope')).toBe(r);
    r = setInherit(r, h, 'stormcaller');
    expect(r.heroes[0]!.inherit).toBe('stormcaller');
    expect(setInherit(r, h, 'duelist')).toBe(r); // not mastered far enough
  });
  it('monsters evolve along their species tree when the level is met; forms switch freely once unlocked', () => {
    let r = rich();
    const m = r.monsters.find(x => EVOLUTIONS[x.kind])!;
    const branch = EVOLUTIONS[m.kind]![0]!;
    expect(evolve(r, m.id, branch.form)).toBe(r); // too low
    r = { ...r, monsters: r.monsters.map(x => (x.id === m.id ? { ...x, level: branch.level, xp: xpFor(branch.level) } : x)) };
    r = evolve(r, m.id, branch.form);
    const mm = r.monsters.find(x => x.id === m.id)!;
    expect(mm.form).toBe(branch.form); expect(mm.forms).toContain(branch.form);
    r = switchForm(r, m.id, null); expect(r.monsters.find(x => x.id === m.id)!.form).toBeNull();
    r = switchForm(r, m.id, branch.form); expect(r.monsters.find(x => x.id === m.id)!.form).toBe(branch.form);
  });
});

describe('the Blacksmith (DA-008, DA-040, DESIGN §9)', () => {
  it('banks gear the modes drop, once each; levels it with Gold; merges two of a kind into the next grade; equips by faction', () => {
    const id = Object.keys(GEAR_DEFS)[0]!;
    let r = rich();
    r = bankGear(r, [{ id, day: 10, from: 'road:boss0', trip: 'trip-1' }, { id, day: 10, from: 'road:boss0', trip: 'trip-2' }]);
    expect(bankGear(r, [{ id, day: 10, from: 'road:boss0', trip: 'trip-1' }])).toBe(r); // a drop counts once
    expect(r.gear).toHaveLength(2);
    const [a, b] = r.gear.map(g => g.uid) as [string, string];
    r = levelGear(r, a);
    expect(r.gear.find(g => g.uid === a)!.level).toBe(2);
    const h = r.heroes[0]!.id;
    r = equip(r, a, h);
    expect(r.gear.find(g => g.uid === a)!.owner).toBe(h);
    expect(mergeGear(r, a, b)).toBe(r); // an equipped item is protected
    r = unequip(r, a);
    r = mergeGear(r, a, b);
    expect(r.gear).toHaveLength(1);
    expect(r.gear[0]).toMatchObject({ uid: a, grade: 2, level: 2 });
    expect(gearStats(r.gear[0]!).hp ?? gearStats(r.gear[0]!).atk ?? gearStats(r.gear[0]!).def).toBeGreaterThan(0);
    const monsterOnly = Object.values(GEAR_DEFS).find(d => d.faction === 'hero')!;
    let s = bankGear(rich(), [{ id: monsterOnly.id, day: 20, from: 'x', trip: 't9' }]);
    expect(equip(s, s.gear[0]!.uid, s.monsters[0]!.id)).toBe(s); // faction restriction
  });
});

describe('recruitment (DESIGN §10.2; docs/103 q11: procedural, role titles, no names)', () => {
  it('a seeded hiring board of candidates with role titles; hiring costs Gold and adds a level-1 recruit; refresh draws anew', () => {
    let r = rich(10_000);
    const board = hiringBoard(r);
    expect(board).toHaveLength(ROSTER.boardSize);
    expect(board.every(c => c.title.length > 0 && !/[A-Z][a-z]+ [A-Z]/.test(c.title))).toBe(true);
    expect(hiringBoard(r)).toEqual(board); // deterministic
    const n = r.heroes.length + r.monsters.length;
    r = hire(r, 0);
    expect(r.heroes.length + r.monsters.length).toBe(n + 1);
    expect(r.gold).toBe(10_000 - board[0]!.price);
    expect(hiringBoard(r)[0]).not.toEqual(board[0]); // the hired slot is redrawn
    const before = hiringBoard(r);
    r = refreshBoard(r);
    expect(hiringBoard(r)).not.toEqual(before);
    expect(hire({ ...r, gold: 0 }, 0).gold).toBe(0);
  });
});

describe('the roster save', () => {
  it('round-trips; a broken save reads as null with a reason, never throwing', () => {
    let r = rich();
    r = deposit(r, { source: 'guild', id: 's1', gold: 5, materials: { thread: 1 } });
    r = bankGear(r, [{ id: Object.keys(GEAR_DEFS)[0]!, day: 10, from: 'x', trip: 't' }]);
    expect(readRoster(serializeRoster(r)).state).toEqual(r);
    expect(readRoster(null).failure).toBe('empty');
    expect(readRoster('{').failure).toBe('corrupt');
    expect(readRoster(JSON.stringify({ ...r, v: 7 })).failure).toBe('version');
    expect(readRoster(JSON.stringify({ ...r, gold: -1 })).failure).toBe('shape');
    expect(readRoster(JSON.stringify({ ...r, gear: [{ uid: 'x', id: 'nope' }] })).failure).toBe('shape');
    for (let k = 0; k < 100; k++) expect(() => readRoster(serializeRoster(r).slice(0, k * 13))).not.toThrow();
  });
});

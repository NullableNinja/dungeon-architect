import { describe, expect, it } from 'vitest';
import { newCompany, type CompanyState } from '../src/v04/engine/company';
import { hire, hirePrice } from '../src/v04/engine/actions';
import { hireCost } from '../src/v04/engine/economy';
import { addTrapCost, upgradeCost, roomSlots, bossSlots } from '../src/v04/engine/data05';
import { addTrapPrice, capacity, claimIncome, dungeonOf, hireManager, newDungeon, pendingIncome, station, upgradePrice, upgradeTile } from '../src/v04/engine/dungeon';
import { addXp } from '../src/v04/engine/actions';
import { buildOptions, choosePath, finishRaid, goldFind, rollDie, startRaid } from '../src/v04/engine/raid';
import { simulateBattle, type BattleMods, type Combatant } from '../src/v04/engine/battle';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { BRANCHES, BRANCH_IDS, NODES_PER_BRANCH, buyTalent, nextTalentCost, talentBonus, talentCost, talentsOwned, type Talents } from '../src/v04/engine/talents';
import type { BoardTile } from '../src/v04/engine/dungeon';
import { oldPrices } from './fixtures/oldPrices'; // S3: flatHires is live

const H = 3_600_000;
const withTalents = (c: CompanyState, t: Partial<Talents>): CompanyState => ({ ...c, talents: { ...c.talents, ...t } });
/** Roll once and settle any fork, so we know which tile the party lands on from this state. */
const roll = (c: CompanyState) => { let x = rollDie(c); while (x.raid?.stage === 'fork') x = choosePath(x, x.raid.fork!.options[0]!); return x; };
/** Put `tile` where the next roll lands, then roll. */
function landOn(c: CompanyState, tile: BoardTile): CompanyState {
  const pos = roll(c).raid!.pos;
  const board = { ...c, dungeons: c.dungeons.map(d => (d.n === c.raid!.dungeon ? { ...d, tiles: d.tiles.map((t, i) => (i === pos ? tile : t)) } : d)) };
  return roll(board);
}
const MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 30 };
const unit = (id: string, side: 'crew' | 'enemy', over: Partial<Combatant> = {}): Combatant => ({
  id, side, name: id, kind: side === 'crew' ? 'goblin_grunt' : 'knight', slot: 0, role: 'bruiser', attack: 'physical', special: 'none',
  stats: { hp: 1000, atk: 20, def: 10, mag: 0, res: 10, spd: 10, crit: 0, critdmg: 0, dodge: 0 }, hp: 1000, ...over,
});

describe('buying nodes', () => {
  it('prices nodes by total nodes owned: round(15 × 1.35^owned)', () => {
    expect([0, 1, 2, 5, 39].map(talentCost)).toEqual([15, 20, 27, Math.round(15 * 1.35 ** 5), Math.round(15 * 1.35 ** 39)]);
    let c: CompanyState = { ...newCompany('t'), souls: 1000 };
    expect(nextTalentCost(c)).toBe(15);
    c = buyTalent(c, 'finance');
    expect(c.souls).toBe(985);
    expect(c.talents.finance).toBe(1);
    expect(nextTalentCost(c)).toBe(20);
    c = buyTalent(c, 'hr');
    expect(c.souls).toBe(965);
    expect(talentsOwned(c)).toBe(2);
  });
  it('climbs a branch in order, stops at ten and needs the souls', () => {
    let c: CompanyState = { ...newCompany('t'), souls: 1e9 };
    for (let i = 0; i < NODES_PER_BRANCH; i++) c = buyTalent(c, 'rnd');
    expect(c.talents.rnd).toBe(10);
    expect(() => buyTalent(c, 'rnd')).toThrow(/complete/);
    expect(() => buyTalent({ ...newCompany('t'), souls: 14 }, 'operations')).toThrow(/souls/);
    expect(() => buyTalent(c, 'marketing' as never)).toThrow(/Unknown/);
  });
  it('describes four branches of ten nodes', () => {
    expect(BRANCHES.map(b => b.id)).toEqual([...BRANCH_IDS]);
    for (const b of BRANCHES) expect(b.nodes.length).toBe(10);
    expect(BRANCHES.find(b => b.id === 'operations')!.nodes[4]!.milestone).toBe(true);
    expect(BRANCHES.find(b => b.id === 'rnd')!.nodes[2]!.text).toMatch(/4 cards/);
  });
});

describe('effects', () => {
  it('is neutral with no nodes and scales per node with milestones', () => {
    const zero = talentBonus(newCompany('z'));
    expect(zero).toEqual({ trapDamageMult: 1, roomLevelBonusPct: 0, buildCostMult: 1, buildOptions: 3, trapStatusPower: 1, hireCostMult: 1, xpMult: 1, roomSlots: 0, bossSlots: 0,
      goldMult: 1, supervisorMult: 1, theftMult: 1, noItemTheft: false, skillDamageMult: 1, shrineCards: 3, startSkill: false, evolveAt: 5 });
    const four = talentBonus(withTalents(newCompany('z'), { operations: 4, hr: 4, finance: 9, rnd: 2 }));
    expect(four.trapDamageMult).toBeCloseTo(1.32); expect(four.roomLevelBonusPct).toBe(4); expect(four.buildCostMult).toBeCloseTo(0.84); expect(four.buildOptions).toBe(3);
    expect(four.hireCostMult).toBeCloseTo(0.8); expect(four.xpMult).toBeCloseTo(1.24); expect(four.roomSlots).toBe(0);
    expect(four.goldMult).toBeCloseTo(1.45); expect(four.supervisorMult).toBeCloseTo(1.72); expect(four.theftMult).toBeCloseTo(0.55); expect(four.noItemTheft).toBe(false);
    expect(four.shrineCards).toBe(3);
    const full = talentBonus(withTalents(newCompany('z'), { operations: 10, hr: 10, finance: 10, rnd: 10 }));
    expect([full.buildOptions, full.trapStatusPower, full.roomSlots, full.bossSlots, full.noItemTheft, full.shrineCards, full.startSkill, full.evolveAt]).toEqual([4, 2, 1, 1, true, 4, true, 4]);
  });
});

describe('wired into the formulas', () => {
  it('discounts hiring and building', () => {
    oldPrices(); // the old price ladder: flatHires off for this test
    const c = withTalents({ ...newCompany('w'), gold: 1e9 }, { hr: 10, operations: 10 });
    const staffed = { ...c, monsters: [...c.monsters, ...c.monsters.map(m => ({ ...m, uid: `${m.uid}x` }))] };
    expect(hirePrice(staffed)).toBe(Math.round(hireCost(6) * 0.5));
    expect(hire(staffed, 0).gold).toBe(staffed.gold - hirePrice(staffed));
    const d = dungeonOf(c, 1);
    const room = d.tiles.findIndex(t => t.kind === 'minion_room');
    expect(upgradePrice(c, 1, room)).toBe(Math.round(upgradeCost('minion_room', 1, 1) * 0.6));
    expect(upgradeTile(c, 1, room).gold).toBe(c.gold - upgradePrice(c, 1, room));
    expect(addTrapPrice(c, 1)).toBe(Math.round(addTrapCost(1, d.tiles.filter(t => t.kind === 'trap').length) * 0.6));
    expect(upgradePrice(newCompany('w'), 1, room)).toBe(upgradeCost('minion_room', 1, 1));
  });
  it('adds a slot to every minion room at HR 5 and every boss room at HR 10', () => {
    const c = newCompany('slots');
    const d = dungeonOf(c, 1);
    const room = { kind: 'room' as const, tile: Number(Object.keys(d.rooms)[0]) }, heart = { kind: 'boss' as const, gate: 'final' as const };
    expect(capacity(d, room, c)).toBe(roomSlots(1));
    expect(capacity(d, room, withTalents(c, { hr: 5 }))).toBe(roomSlots(1) + 1);
    expect(capacity(d, heart, withTalents(c, { hr: 5 }))).toBe(bossSlots('final', 1));
    expect(capacity(d, heart, withTalents(c, { hr: 10 }))).toBe(bossSlots('final', 1) + 1);
    expect(capacity(d, room, 1)).toBe(roomSlots(1));
    expect(() => station(c, 1, room, ['m:1', 'm:2'])).toThrow(/slot/);
    expect(station(withTalents(c, { hr: 5 }), 1, room, ['m:1', 'm:2']).dungeons[0]!.rooms[String(room.tile)]).toEqual(['m:1', 'm:2']);
  });
  it('raises supervisor income and XP, and raid gold', () => {
    const base = newCompany('inc', 0);
    const cleared = { ...base, gold: 1e6, dungeons: base.dungeons.map(d => ({ ...d, cleared: true })) };
    const plain = hireManager(cleared, 1, 0), boosted = withTalents(plain, { finance: 10, hr: 10 });
    const a = pendingIncome(plain, dungeonOf(plain, 1), 2 * H), b = pendingIncome(boosted, dungeonOf(boosted, 1), 2 * H);
    expect(b.gold).toBeGreaterThanOrEqual(Math.floor(a.gold * 1.8) - 1);
    expect(b.xp).toBeGreaterThanOrEqual(Math.floor(a.xp * 1.6) - 1);
    expect(claimIncome(boosted, 1, 2 * H, addXp).gold - boosted.gold).toBe(b.gold);
    const d = dungeonOf(base, 1);
    expect((1 + goldFind(withTalents(base, { finance: 4 }), d) / 100)).toBeCloseTo((1 + goldFind(base, d) / 100) * 1.2);
  });
  it('cuts theft and, at Finance 10, thieves take no items', () => {
    const rich = (t: Partial<Talents>) => {
      const c = withTalents({ ...newCompany('theft'), gold: 100000, inventory: [{ uid: 'i:loot', defId: 'placeholder_wooden_sword', rarity: 'epic' as const, level: 5 }] }, t);
      // v0.8 WP-15: dungeons 1–2 never steal items, so this raids dungeon 3.
      const d3 = station({ ...c, dungeons: [...c.dungeons, newDungeon(c.seed, 2), newDungeon(c.seed, 3)] }, 3, { kind: 'boss', gate: 'final' }, ['m:1']);
      return finishRaid(startRaid(d3, 3), false).lastOutcome!;
    };
    const plain = rich({}), half = rich({ finance: 9 }), safe = rich({ finance: 10 });
    expect(plain.stolenGold).toBeGreaterThan(0);
    expect(half.stolenGold).toBe(Math.floor(plain.stolenGold * 0.55));
    expect(plain.stolenItem).not.toBeNull();
    expect(safe.stolenItem).toBeNull();
    expect(safe.stolenGold).toBe(Math.floor(plain.stolenGold * 0.5));
  });
  it('gives more XP per raid with HR nodes', () => {
    const plain = finishRaid(startRaid(newCompany('xp'), 1), true).lastOutcome!;
    const boosted = finishRaid(startRaid(withTalents(newCompany('xp'), { hr: 5 }), 1), true).lastOutcome!;
    expect(boosted.xp).toBe(Math.round(plain.xp * 1.3));
  });
  it('makes traps hit harder and counts trap hits', () => {
    const spikes: BoardTile = { kind: 'trap', trap: 'spikes', level: 1 };
    const lost = (t: Partial<Talents>) => {
      const c = startRaid(withTalents(newCompany('trap'), t), 1);
      const after = landOn(c, spikes);
      expect(after.stats.trapHits).toBe(1);
      return c.raid!.heroes.reduce((s, h, i) => s + h.hp - after.raid!.heroes[i]!.hp, 0);
    };
    expect(lost({ operations: 10 })).toBeGreaterThan(lost({}) * 1.6);
  });
  it('offers 4 cards at card shrines from R&D 3 and a 4th build option from Operations 5', () => {
    const offer = (t: Partial<Talents>) => landOn(startRaid(withTalents(newCompany('shrine'), t), 1), { kind: 'card_shrine', level: 1 }).raid!.offer!;
    expect(offer({}).length).toBe(3);
    expect(offer({ rnd: 3 }).length).toBe(4);
    expect(new Set(offer({ rnd: 3 })).size).toBe(4);
    const build = (t: Partial<Talents>) => landOn(startRaid(withTalents(newCompany('build'), t), 1), { kind: 'build', level: 1 }).raid!.build!;
    expect(build({}).length).toBe(3);
    expect(build({ operations: 5 }).length).toBe(4);
    // The 4th option is appended: the first three are exactly the default offer.
    const c = startRaid(newCompany('build'), 1);
    expect(buildOptions(dungeonOf(c, 1), c.raid!, 4).slice(0, 3)).toEqual(buildOptions(dungeonOf(c, 1), c.raid!));
  });
  it('starts raids with a random level-1 skill from R&D 6', () => {
    expect(startRaid(newCompany('skill'), 1).raid!.skills).toEqual({});
    const skills = startRaid(withTalents(newCompany('skill'), { rnd: 6 }), 1).raid!.skills;
    expect(Object.values(skills)).toEqual([1]);
    expect(startRaid(withTalents(newCompany('skill'), { rnd: 6 }), 1).raid!.skills).toEqual(skills);
  });
});

describe('battle hooks', () => {
  const fight = (mods: Partial<BattleMods>, enemy: Partial<Combatant> = {}) => simulateBattle({
    crew: [unit('m', 'crew', { stats: { hp: 1e6, atk: 5, def: 10, mag: 0, res: 10, spd: 12, crit: 0, critdmg: 0, dodge: 0 }, hp: 1e6 })],
    enemies: [unit('a', 'enemy', enemy), unit('b', 'enemy', { slot: 1 }), unit('c', 'enemy', { slot: 2 })], seed: 'hooks', mods: { ...MODS, ...mods },
  });
  const firstHit = (events: ReturnType<typeof fight>['events'], special: string) => events.find(e => e.kind === 'damage' && e.special === special)!.amount!;
  it('scales skill damage', () => {
    const skills = [{ id: 'arcane_memo' as const, level: 1 }];
    expect(firstHit(fight({ skills, skillPower: 3 }).events, 'arcane_memo')).toBeGreaterThan(firstHit(fight({ skills }).events, 'arcane_memo') * 2);
  });
  it('evolves skills at level 4 when told to', () => {
    const skills = [{ id: 'fireball' as const, level: 4 }];
    const hits = (r: ReturnType<typeof fight>) => r.events.filter(e => e.kind === 'damage' && e.special === 'fireball').length;
    expect(hits(fight({ skills, evolveAt: 4 }))).toBeGreaterThan(hits(fight({ skills })));
  });
  it('doubles carried-in statuses with statusPower 2', () => {
    expect(firstHit(fight({}, { statuses: ['poison'], statusPower: 2 }).events, 'poison')).toBe(2 * firstHit(fight({}, { statuses: ['poison'] }).events, 'poison'));
  });
});

describe('save repair', () => {
  it('round-trips talents and clamps bad values', () => {
    const c = withTalents(newCompany('save'), { hr: 3, rnd: 10 });
    expect(decodeSave(encodeSave(c))).toEqual(c);
    const bad = decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: { ...c, talents: { hr: 99, finance: -2, operations: 'x', rnd: 2.6, junk: 4 } } }));
    expect(bad.talents).toEqual({ operations: 0, hr: 10, finance: 0, rnd: 2 });
    const { talents: _t, ...old } = c;
    expect(decodeSave(JSON.stringify({ format: 'dungeon-architect-v04', version: 2, epoch: 2, company: old })).talents).toEqual({ operations: 0, hr: 0, finance: 0, rnd: 0 });
  });
});

import { describe, expect, it } from 'vitest';
import { simulateBattle, type Combatant, type BattleMods } from '../src/v04/engine/battle';
import { generateParty } from '../src/v04/engine/party';
import { buildCrew } from '../src/v04/engine/shift';
import { newCompany } from '../src/v04/engine/company';
import { CLASSES, MONSTERS } from '../src/v04/engine/data';
import type { ClassId, MonsterId, Stats } from '../src/v04/engine/types';

const NO_MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
function unit(side: 'crew' | 'enemy', kind: MonsterId | ClassId, slot: number, overrides: Partial<Stats> = {}): Combatant {
  const spec = side === 'crew' ? MONSTERS[kind as MonsterId] : CLASSES[kind as ClassId];
  const stats = { ...spec.base, ...overrides };
  return { id: `${side}:${slot}`, side, name: `${kind} ${slot}`, kind, slot, role: spec.role, attack: spec.attack, special: spec.special,
    taunt: spec.taunt, targetsBack: 'targetsBack' in spec ? spec.targetsBack : undefined, stats, hp: stats.hp, boss: false };
}
const run = (crew: Combatant[], enemies: Combatant[], seed = 'battle-seed', mods = NO_MODS) => simulateBattle({ crew, enemies, seed, mods });

describe('team battle', () => {
  it('is deterministic for the same seed', () => {
    const make = () => [[unit('crew', 'goblin_grunt', 0), unit('crew', 'goblin_shaman', 1)], [unit('enemy', 'knight', 0), unit('enemy', 'mage', 1)]] as const;
    const [a1, b1] = make(); const [a2, b2] = make();
    expect(run([...a1], [...b1]).events).toEqual(run([...a2], [...b2]).events);
  });

  it('always ends within 120 actions with an end event and a winner', () => {
    for (let i = 0; i < 100; i++) {
      const result = run([unit('crew', 'slime_intern', 0, { atk: 1 })], [unit('enemy', 'knight', 0, { atk: 1 })], `bound-${i}`);
      expect(result.actions).toBeLessThanOrEqual(120);
      expect(result.events.at(-1)!.kind).toBe('end');
      expect(['crew', 'enemy']).toContain(result.winner);
    }
  });

  it('lets a goblin grunt strike twice on every third action', () => {
    const result = run([unit('crew', 'goblin_grunt', 0, { crit: 0 })], [unit('enemy', 'knight', 0, { hp: 5000, dodge: 0 })]);
    const special = result.events.filter(e => e.special === 'double_strike' && e.actor === 'crew:0');
    expect(special.length).toBeGreaterThan(0);
    const firstSpecial = result.events.indexOf(special[0]!);
    const hits = result.events.slice(firstSpecial, firstSpecial + 4).filter(e => e.kind === 'damage' && e.actor === 'crew:0');
    expect(hits.length).toBe(2);
  });

  it('makes attackers hit a taunting tank even when it is not in front', () => {
    const result = run([unit('crew', 'goblin_grunt', 0)], [unit('enemy', 'rogue', 0, { dodge: 0 }), unit('enemy', 'knight', 1, { dodge: 0 })]);
    const firstHit = result.events.find(e => e.kind === 'damage' && e.actor === 'crew:0')!;
    expect(firstHit.target).toBe('enemy:1');
  });

  it('has a skeleton clerk heal the most injured coworker', () => {
    const hurt = unit('crew', 'goblin_grunt', 0); hurt.hp = 20;
    const result = run([hurt, unit('crew', 'skeleton_clerk', 1)], [unit('enemy', 'knight', 0, { atk: 1, hp: 3000 })]);
    const heal = result.events.find(e => e.kind === 'heal' && e.actor === 'crew:1');
    expect(heal?.target).toBe('crew:0');
  });

  it('never crits or dodges when those chances are zero', () => {
    const result = run([unit('crew', 'goblin_grunt', 0, { crit: 0, dodge: 0 })], [unit('enemy', 'barbarian', 0, { crit: 0, dodge: 0 })]);
    expect(result.events.some(e => e.crit)).toBe(false);
    expect(result.events.some(e => e.kind === 'miss')).toBe(false);
  });

  it('revives a knocked-out monster once when the crew has a revive charge', () => {
    const result = run([unit('crew', 'goblin_grunt', 0, { hp: 30 })], [unit('enemy', 'barbarian', 0, { atk: 200 })], 'revive', { ...NO_MODS, reviveCharges: 1, reviveHpPct: 50 });
    expect(result.events.some(e => e.special === 'revive')).toBe(true);
    expect(result.revivesUsed).toBe(1);
  });

  it('records every unit’s HP on each event for playback', () => {
    const result = run([unit('crew', 'goblin_grunt', 0)], [unit('enemy', 'knight', 0)]);
    for (const event of result.events) expect(event.hp).toHaveLength(result.units.length);
  });
});

describe('adventurer parties', () => {
  it('grows from a lone adventurer on floor 1 to full parties deeper down', () => {
    expect(generateParty('p', 1, 1)).toHaveLength(1);
    expect(generateParty('p', 20, 9).length).toBe(4);
  });
  it('puts a champion at wave 10 and makes them a boss', () => {
    const party = generateParty('p', 3, 10);
    expect(party.some(u => u.boss && u.kind.startsWith('champion_'))).toBe(true);
  });
  it('scales adventurers up by floor', () => {
    const hp = (floor: number) => generateParty('scale', floor, 1).reduce((s, u) => s + u.stats.hp / generateParty('scale', floor, 1).length, 0);
    expect(hp(30)).toBeGreaterThan(hp(1) * 3);
  });
  it('is the same party for the same seed, floor and wave', () => {
    expect(generateParty('same', 7, 4)).toEqual(generateParty('same', 7, 4));
  });
});

describe('crew from the company', () => {
  it('builds a post in order with effective stats, carried-over HP, and skips knocked-out monsters', () => {
    const company = newCompany('crew');
    const uids = company.monsters.map(m => m.uid);
    const crew = buildCrew(company, uids, [], { [uids[0]!]: 10 });
    expect(crew.map(c => c.id)).toEqual(uids);
    expect(crew[0]!.hp).toBe(10);
    const buffed = buildCrew(company, uids, [{ type: 'stat_pct', stat: 'atk', value: 50 }], {});
    expect(buffed[0]!.stats.atk).toBeGreaterThan(crew[0]!.stats.atk);
    expect(buildCrew(company, uids, [], { [uids[0]!]: 0 }).map(c => c.id)).toEqual(uids.slice(1));
    expect(buildCrew(company, uids, [], {}, 2)[0]!.stats.hp).toBeCloseTo(crew[0]!.stats.hp * 2, 0);
  });

  it('counts a stalemate at the action cap as a loss, so outlasting is not a win', () => {
    const result = run([unit('crew', 'slime_intern', 0, { atk: 1, hp: 99999 })], [unit('enemy', 'knight', 0, { atk: 1, hp: 99999 })], 'stalemate');
    expect(result.actions).toBe(120);
    expect(result.retreat).toBe(true);
    expect(result.winner).toBe('enemy');
  });
});

import { describe, expect, it } from 'vitest';
import { simulateBattle, type Combatant, type BattleMods } from '../src/v04/engine/battle';
import { CLASSES, MONSTERS } from '../src/v04/engine/data';
import { CLASS_RESIST } from '../src/v04/engine/skills';
import type { ClassId, MonsterId, SkillId, Stats, StatusId } from '../src/v04/engine/types';

const MODS: BattleMods = { lifesteal: 0, thorns: 0, doubleStrike: 0, shieldStart: 0, executeBelow: 0, reviveCharges: 0, reviveHpPct: 0 };
function unit(side: 'crew' | 'enemy', kind: MonsterId | ClassId, slot: number, overrides: Partial<Stats> = {}, extra: Partial<Combatant> = {}): Combatant {
  const spec = side === 'crew' ? MONSTERS[kind as MonsterId] : CLASSES[kind as ClassId];
  const stats = { ...spec.base, crit: 0, dodge: 0, ...overrides };
  return { id: `${side}:${slot}`, side, name: `${kind} ${slot}`, kind, slot, role: spec.role, attack: spec.attack, special: 'none', stats, hp: stats.hp, ...extra };
}
const withSkills = (skills: { id: SkillId; level: number }[]): BattleMods => ({ ...MODS, skills });

describe('v0.5 battle upgrades', () => {
  it('reports final HP for both sides and accepts carried-over hero HP', () => {
    const hero = unit('enemy', 'knight', 0, { hp: 500 }, { hp: 120 });
    const r = simulateBattle({ crew: [unit('crew', 'goblin_grunt', 0, { atk: 1, hp: 9999 })], enemies: [hero], seed: 's', mods: MODS });
    expect(r.finalHp['enemy:0']).toBeLessThanOrEqual(120);
    expect(r.finalHp['crew:0']).toBeGreaterThan(0);
    expect(r.units.find(u => u.id === 'enemy:0')!.maxHp).toBe(500);
  });
  it('skips units that start knocked out', () => {
    const down = unit('enemy', 'mage', 1, {}, { hp: 0 });
    const r = simulateBattle({ crew: [unit('crew', 'goblin_grunt', 0)], enemies: [unit('enemy', 'knight', 0), down], seed: 's', mods: MODS });
    expect(r.events.some(e => e.actor === 'enemy:1' && e.kind === 'action')).toBe(false);
  });
  it('fires a skill on its cadence and levels scale its damage', () => {
    const fight = (level: number) => simulateBattle({ crew: [unit('crew', 'goblin_grunt', 0, { atk: 50, hp: 99999 })], enemies: [unit('enemy', 'knight', 0, { hp: 99999, def: 0 })], seed: 'k', mods: withSkills([{ id: 'arcane_memo', level }]) });
    const hits = (level: number) => fight(level).events.filter(e => e.special === 'arcane_memo' && e.kind === 'damage');
    expect(hits(1).length).toBeGreaterThan(5);
    expect(hits(5)[0]!.amount!).toBeGreaterThan(hits(1)[0]!.amount!);
  });
  it('throwing stars hit several times and gain a hit per level', () => {
    const count = (level: number) => {
      const r = simulateBattle({ crew: [unit('crew', 'goblin_grunt', 0)], enemies: [unit('enemy', 'knight', 0, { hp: 99999 })], seed: 'k', mods: withSkills([{ id: 'throwing_stars', level }]) });
      const first = r.events.findIndex(e => e.special === 'throwing_stars');
      const action = r.events.slice(first).findIndex((e, i) => i > 0 && e.kind === 'action');
      return r.events.slice(first, first + (action < 0 ? 99 : action)).filter(e => e.special === 'throwing_stars' && e.kind === 'damage').length;
    };
    expect(count(1)).toBe(2);
    expect(count(3)).toBe(4);
  });
  it('applies starting statuses: burn ticks damage and freeze skips the first action', () => {
    const hero = unit('enemy', 'knight', 0, { hp: 1000, spd: 999 }, { statuses: ['burn', 'freeze'] as StatusId[] });
    const r = simulateBattle({ crew: [unit('crew', 'slime_intern', 0, { atk: 1, hp: 9999 })], enemies: [hero], seed: 's', mods: MODS });
    expect(r.events.some(e => e.special === 'burn' && e.kind === 'damage' && e.target === 'enemy:0')).toBe(true);
    const firstHeroTurn = r.events.find(e => e.actor === 'enemy:0' && (e.kind === 'action' || e.special === 'frozen'));
    expect(firstHeroTurn?.special).toBe('frozen');
  });
  it('class resistance reduces matching elemental damage', () => {
    const dmg = (cls: ClassId) => {
      const r = simulateBattle({ crew: [unit('crew', 'goblin_shaman', 0, { mag: 60, hp: 99999 })], enemies: [unit('enemy', cls, 0, { hp: 99999, res: 0, def: 0 }, { resist: CLASS_RESIST[cls] })], seed: 'r', mods: withSkills([{ id: 'fireball', level: 1 }]) });
      return r.events.find(e => e.special === 'fireball' && e.kind === 'damage')!.amount!;
    };
    expect(dmg('mage')).toBeLessThan(dmg('rogue'));
  });
  it('shatters a burning hero hit by ice for bonus damage', () => {
    const hero = unit('enemy', 'rogue', 0, { hp: 99999, spd: 1 }, { statuses: ['burn'] as StatusId[] });
    const r = simulateBattle({ crew: [unit('crew', 'goblin_shaman', 0, { mag: 60, hp: 99999, spd: 200 })], enemies: [hero], seed: 'r', mods: withSkills([{ id: 'ice_shard', level: 1 }]) });
    expect(r.events.some(e => e.special === 'shatter')).toBe(true);
  });
  it('stays deterministic and bounded with every skill at max level', () => {
    const all = (['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo'] as SkillId[]).map(id => ({ id, level: 5 }));
    const go = () => simulateBattle({ crew: [unit('crew', 'goblin_grunt', 0), unit('crew', 'goblin_shaman', 1)], enemies: ['knight', 'mage', 'cleric', 'bard'].map((k, i) => unit('enemy', k as ClassId, i, { hp: 3000 })), seed: 'max', mods: withSkills(all) });
    const a = go(), b = go();
    expect(a.events).toEqual(b.events);
    expect(a.actions).toBeLessThanOrEqual(120);
    for (const e of a.events) expect(e.hp.every(h => Number.isFinite(h) && h >= 0)).toBe(true);
  });
});

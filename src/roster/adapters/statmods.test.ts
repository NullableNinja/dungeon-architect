// H1 fh-h1-025 (M5): the roster's stat mods (training, form, gear, rarity) applied in each mode's combat adapter, behind
// an optional `modsOf`: without it every fight is exactly as before (the sims don't move); with it the unit is stronger.
import { describe, expect, it } from 'vitest';
import { applyStatMods, type StatMods } from '../api';
import { crewMaxHp, shiftCombat, shiftCombatWith } from '../../shift/combat';
import { expeditionCombat, expeditionCombatWith, travelerMaxHp } from '../../expedition/combat';
import { guildCombat, guildCombatWith, heroMaxHp } from '../../guild/combat';
import { ENDLESS } from '../../guild/engine/content';
import type { CrewMember } from '../../shift/engine/types';

const none = () => undefined;
const strong: StatMods = { hpPct: 50, atkPct: 50, defPct: 50, magPct: 50, resPct: 0, flat: { atk: 10 } };

describe('applyStatMods', () => {
  it('adds flat, then scales by percent; absent mods change nothing', () => {
    const s = { hp: 100, atk: 10, def: 5, mag: 0, res: 4, spd: 90, crit: 5, dodge: 2 };
    expect(applyStatMods(s, undefined)).toEqual(s);
    expect(applyStatMods(s, strong)).toMatchObject({ hp: 150, atk: 30, def: 7.5, mag: 0, res: 4, spd: 90 });
  });
});

describe('Defense with the roster', () => {
  const crew = (k: number): CrewMember[] => [{ id: 'm1', kind: 'goblin_grunt', level: 3, maxHp: crewMaxHp('goblin_grunt', 3), hp: crewMaxHp('goblin_grunt', 3) * k, energy: 0 }];
  const foes = [{ kind: 'rogue', level: 3 }, { kind: 'ranger', level: 3 }];
  it('no mods: identical to the plain port; mods: max HP and the fight reflect them', () => {
    expect(shiftCombatWith(none).fight(crew(1), foes, 's', [], 0)).toEqual(shiftCombat.fight(crew(1), foes, 's', [], 0));
    expect(Math.abs(crewMaxHp('goblin_grunt', 3, strong) - crewMaxHp('goblin_grunt', 3) * 1.5)).toBeLessThanOrEqual(1);
    const m = crewMaxHp('goblin_grunt', 3, strong);
    const boosted = shiftCombatWith(() => strong).fight([{ ...crew(1)[0]!, maxHp: m, hp: m }], foes, 's', [], 0);
    expect(boosted.stage.units.find(u => u.id === 'm1')!.maxHp).toBe(m);
  });
});

describe('Expeditions with the roster', () => {
  const t = (mods?: StatMods) => { const b = { id: 'h1', classId: 'knight', job: 'vanguard', level: 3, rank: 0 }; const maxHp = travelerMaxHp(b, [], mods); return { ...b, maxHp, hp: maxHp, energy: 0 }; };
  const foes = [{ kind: 'slime_intern', level: 3 }, { kind: 'goblin_grunt', level: 3 }];
  it('no mods: identical; mods: a bigger traveler', () => {
    expect(expeditionCombatWith(none).fight(t(), foes, 'e', [], 1)).toEqual(expeditionCombat.fight(t(), foes, 'e', [], 1));
    expect(Math.abs(travelerMaxHp({ classId: 'knight', job: 'vanguard', level: 3, rank: 0 }, [], strong) - travelerMaxHp({ classId: 'knight', job: 'vanguard', level: 3, rank: 0 }, []) * 1.5)).toBeLessThanOrEqual(1);
    const f = expeditionCombatWith(() => strong).fight(t(strong), foes, 'e', [], 1);
    expect(f.stage.units.find(u => u.id === 'h1')!.maxHp).toBe(t(strong).maxHp);
  });
});

describe('the Guild with the roster', () => {
  const p = (mods?: StatMods) => ['knight', 'rogue', 'mage', 'cleric'].map((c, i) => { const maxHp = heroMaxHp(c, 3, mods); return { id: `h${i + 1}`, classId: c, role: 'bruiser' as const, level: 3, maxHp, hp: maxHp, energy: 0, stance: 'balanced', rules: [] }; });
  it('no mods: identical; mods: stronger heroes', () => {
    expect(guildCombatWith(none).fight(p(), ENDLESS.foes(5), 'g')).toEqual(guildCombat.fight(p(), ENDLESS.foes(5), 'g'));
    const f = guildCombatWith(() => strong).fight(p(strong), ENDLESS.foes(5), 'g');
    expect(f.stage.units.find(u => u.id === 'h1')!.maxHp).toBe(heroMaxHp('knight', 3, strong));
  });
});

describe('the roster hands each mode its mods', () => {
  it('crew max HP and the traveler\'s max HP include the roster\'s training; modsFrom feeds the ports', async () => {
    const { newRoster } = await import('../engine/roster');
    const { buyTraining } = await import('../engine/training');
    const { crewFromRoster } = await import('./shift');
    const { modsFrom } = await import('../api');
    const { travelerMaxHpFrom } = await import('./expedition');
    let r = { ...newRoster('x'), gold: 1e6 };
    const before = crewFromRoster(r)[0]!.maxHp;
    for (let i = 0; i < 5; i++) r = buyTraining(r, 'monster', 'hp');
    expect(crewFromRoster(r)[0]!.maxHp).toBeGreaterThan(before);
    expect(modsFrom(r)('m1')!.hpPct).toBe(5);
    const t = { classId: 'knight', job: 'vanguard', level: 1, rank: 0 };
    expect(travelerMaxHpFrom(r, 'h1')(t, [])).toBeGreaterThanOrEqual(travelerMaxHp(t, [])); // gear's flat HP
  });
});

// Hero Expedition combat port over production simulateBattle (the traveler is the crew side; monsters the enemy).
import { describe, expect, it } from 'vitest';
import { TRIP } from './engine/content';
import { fight, newTrip } from './engine/trip';
import type { TravelerState } from './engine/types';
import { expeditionCombat, expeditionCombatPort, foeCombatants, giftMods, travelerMaxHp, travelerStats } from './combat';

const traveler = (gifts: string[] = [], job = 'vanguard', rank = 0, hpPct = 1): TravelerState => {
  const base = { id: 'hero-1', classId: 'knight', job, level: 3, rank };
  const maxHp = travelerMaxHp(base, gifts);
  return { ...base, maxHp, hp: Math.round(maxHp * hpPct), energy: 0 };
};
const foes = [{ kind: 'slime_intern', level: 2 }, { kind: 'goblin_grunt', level: 2 }];

describe('the expedition combat port', () => {
  it('is deterministic; the traveler is the crew side, foes the enemy side, with their art', () => {
    const t = traveler();
    const a = expeditionCombat.fight(t, foes, 's1', [], 1), b = expeditionCombat.fight(t, foes, 's1', [], 1);
    expect(b).toEqual(a);
    expect(a.stage.units.map(u => u.side)).toEqual(['crew', 'enemy', 'enemy']);
    expect(a.stage.units.every(u => !!u.look)).toBe(true);
    expect(a.stage.events.every(e => e.energy!.length === a.stage.units.length)).toBe(true);
    expect(a.traveler.hp).toBeLessThanOrEqual(t.maxHp);
    expect(expeditionCombatPort.fight).toBe(expeditionCombat.fight);
  });
  it('gifts become production rules: run skills with cadence, upgrades on them, BattleMods and switches', () => {
    const m = giftMods(['opening_thunder', 'arc_jump', 'overloaded', 'frost', 'frostbite', 'retribution', 'static_charge', 'vampiric_grip'], 1);
    const lightning = m.skills!.find(s => s.id === 'chain_lightning')!;
    expect(lightning).toMatchObject({ level: 3, every: 2, offset: 1, all: true });
    expect(m.skills!.find(s => s.id === 'ice_shard')).toMatchObject({ level: 1 });
    expect(m).toMatchObject({ ambush: true, frozenTakenPct: 40, thorns: 30, thornsShock: true, lifesteal: 15, reviveCharges: 1, reviveHpPct: TRIP.rescueHpPct });
    expect(giftMods(['arc_jump'], 0).skills).toBeUndefined(); // an upgrade without its skill does nothing
    expect(giftMods([], 0).reviveCharges).toBe(0);
  });
  it('job, mastery and gift stats change the traveler; max HP is the trip\'s one scale', () => {
    const plain = travelerStats({ classId: 'knight', level: 3, job: 'duelist', rank: 0 }, []);
    expect(travelerStats({ classId: 'knight', level: 3, job: 'duelist', rank: 3 }, []).atk).toBeGreaterThan(plain.atk);
    expect(travelerStats({ classId: 'knight', level: 3, job: 'duelist', rank: 0 }, ['iron_resolve']).atk).toBeCloseTo(plain.atk * 1.2, 0);
    expect(travelerMaxHp({ classId: 'knight', level: 3, job: 'vanguard', rank: 0 }, ['second_wind'])).toBeGreaterThan(travelerMaxHp({ classId: 'knight', level: 3, job: 'vanguard', rank: 0 }, []));
    const boss = foeCombatants([{ kind: 'ogre_bouncer', level: 4, boss: true }, { kind: 'ogre_bouncer', level: 4 }]);
    expect(boss[0]!.stats.hp).toBeGreaterThan(boss[1]!.stats.hp);
    expect(boss.every(u => u.side === 'enemy')).toBe(true);
  });
  it('the free resurrection is production\'s revive: the same battle continues, energy starts at 0, the trip spends it', () => {
    // A worn traveler against a boss: find a seed where the revive fires.
    const t = traveler([], 'vanguard', 0, 0.15);
    const tough = [{ kind: 'ogre_bouncer', level: 6, boss: true }];
    let fired = null as ReturnType<typeof expeditionCombat.fight> | null;
    for (let k = 0; k < 30 && !fired; k++) { const out = expeditionCombat.fight(t, tough, `r${k}`, [], 1); if (out.rescuesUsed) fired = out; }
    expect(fired).not.toBeNull();
    const at = fired!.stage.events.findIndex(e => e.special === 'revive');
    expect(fired!.stage.events[at]!.gift?.id).toBe('rescue');
    expect(fired!.stage.events[at]!.energy![0]).toBe(0);
    expect(fired!.stage.events.slice(at + 1).some(e => e.kind === 'action')).toBe(true); // it fought on
    // Without a rescue left, no revive.
    for (let k = 0; k < 30; k++) expect(expeditionCombat.fight(t, tough, `r${k}`, [], 0).rescuesUsed).toBe(0);
  });
  it('the events a gift caused carry its name and amount', () => {
    const t = traveler(['opening_thunder', 'vampiric_grip', 'retribution']);
    const out = expeditionCombat.fight(t, foes, 'tags', ['opening_thunder', 'vampiric_grip', 'retribution'], 0);
    const tags = out.stage.events.filter(e => e.gift).map(e => e.gift!);
    expect(tags.some(g => g.id === 'opening_thunder' && /^Opening Thunder −\d+$/.test(g.text))).toBe(true);
    for (const g of tags) expect(g.text.length).toBeGreaterThan(0);
  });
  it('plugs into the trip engine: a fight resolves through the port and carries HP', () => {
    let s = newTrip({ destination: 'road', traveler: { id: 'hero-1', classId: 'knight', level: 1 }, job: 'vanguard', seed: 'plug', maxHpOf: travelerMaxHp });
    expect(s.traveler.maxHp).toBe(travelerMaxHp(s.traveler, s.gifts));
    s = { ...s, phase: { t: 'battle', day: 1, kind: 'battle', foes: [{ kind: 'slime_intern', level: 1 }], seed: 'x' }, day: 1 };
    const after = fight(s, expeditionCombatPort);
    expect(after.phase.t === 'ready' || after.phase.t === 'report').toBe(true);
    expect(after.traveler.hp).toBeLessThanOrEqual(s.traveler.maxHp);
  });
});

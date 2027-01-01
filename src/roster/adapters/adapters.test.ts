// H1 fh-h1-023 (M5): each mode reads levels and gear from the roster through one small API, and pays in through it.
import { describe, expect, it } from 'vitest';
import { GEAR_DEFS } from '../engine/content';
import { bankGear, equip } from '../engine/blacksmith';
import { buyTraining } from '../engine/training';
import { newRoster } from '../engine/roster';
import { statModsOf, unitView } from '../api';
import { crewFromRoster, settleShift } from './shift';
import { settleTrip, travelerFromRoster } from './expedition';
import { adventurersFromRoster, settleGuild } from './guild';
import { fight, newShift, resolve } from '../../shift/engine/shift';
import { HOLLOWS } from '../../shift/engine/boards';
import { newTrip } from '../../expedition/engine/trip';
import { ROUTES } from '../../guild/engine/content';
import type { TripState } from '../../expedition/engine/types';
import type { GuildState } from '../../guild/engine/types';
import { newGuild } from '../../guild/engine/guild';

describe('the roster API', () => {
  it('a unit\'s level, form and stat mods: faction training plus equipped gear', () => {
    let r = { ...newRoster('a'), gold: 1e6 };
    r = buyTraining(r, 'hero', 'atk');
    const id = Object.keys(GEAR_DEFS).find(k => GEAR_DEFS[k]!.faction !== 'monster' && GEAR_DEFS[k]!.stats.atk)!;
    r = bankGear(r, [{ id, day: 10, from: 'x', trip: 't' }]);
    r = equip(r, r.gear.at(-1)!.uid, 'h1');
    const m = statModsOf(r, 'h1');
    expect(m.atkPct).toBe(1);
    expect(m.flat.atk).toBeGreaterThan(0);
    expect(statModsOf(r, 'm1').atkPct).toBe(0);
    expect(unitView(r, 'h1')).toMatchObject({ id: 'h1', faction: 'hero', level: 1, classId: 'knight', job: 'vanguard' });
    expect(unitView(r, 'nope')).toBeNull();
  });
});

describe('Defense reads the monsters and pays in', () => {
  it('the crew is the roster\'s monsters at their levels; a settled shift pays Gold and ore once and levels the crew', () => {
    let r = newRoster('d');
    const crew = crewFromRoster(r);
    expect(crew.map(c => c.id)).toEqual(['m1', 'm2', 'm3']);
    expect(crew.every(c => c.level === 1 && c.maxHp > 0)).toBe(true);
    let s = newShift({ boardId: 'hollows', crew, seed: 'd', shiftId: 'shift-d' });
    s = { ...s, lap: HOLLOWS.laps - 1, at: HOLLOWS.gate, phase: { t: 'landed', roll: 1, at: HOLLOWS.gate, path: [HOLLOWS.gate] } };
    s = fight(resolve(s), { fight: c => ({ won: true, log: [], crew: c.map(x => ({ id: x.id, hp: x.hp, energy: 0 })) }) });
    expect(s.phase).toEqual({ t: 'report', won: true });
    r = settleShift(r, s);
    expect(r.gold).toBe(s.earned.gold);
    expect(r.materials.ore).toBe(s.earned.ore);
    expect(r.monsters.every(m => m.xp > 0)).toBe(true);
    expect(settleShift(r, s)).toBe(r); // once
  });
});

describe('Expeditions read a hero and pay in', () => {
  it('the traveler is a roster hero with its job\'s rank; a settled trip pays Gold, banks boss gear, adds mastery and shared XP once', () => {
    let r = newRoster('e');
    const t = travelerFromRoster(r, 'h3')!;
    expect(t).toMatchObject({ traveler: { id: 'h3', classId: 'mage', level: 1 }, job: 'stormcaller', rank: 0 });
    let trip: TripState = newTrip({ destination: 'road', traveler: t.traveler, job: t.job, rank: t.rank, seed: 'e' });
    trip = { ...trip, day: 20, phase: { t: 'report', result: 'leave' }, earned: { gold: 300, xp: 8, finds: [], gear: [{ id: 'bouncer_buckler', day: 10, from: 'road:boss0', trip: trip.tripId }] } };
    r = settleTrip(r, trip);
    expect(r.gold).toBe(300);
    expect(r.gear.filter(g => g.from !== 'recruit').map(g => g.id)).toEqual(['bouncer_buckler']);
    const h = r.heroes.find(x => x.id === 'h3')!;
    expect(h.mastery.stormcaller).toBe(8);
    expect(h.xp).toBeGreaterThan(0);
    expect(settleTrip(r, trip)).toBe(r);
    expect(travelerFromRoster(r, 'nope')).toBeNull();
  });
});

describe('the Guild reads the heroes and pays in', () => {
  it('adventurers are roster heroes; a return pays the one wallet and levels the party once (L-05, L-06)', () => {
    let r = newRoster('g');
    const adv = adventurersFromRoster(r);
    expect(adv.map(a => [a.id, a.classId, a.role])).toEqual([['h1', 'knight', 'tank'], ['h2', 'rogue', 'bruiser'], ['h3', 'mage', 'caster'], ['h4', 'cleric', 'support']]);
    const g: GuildState = { ...newGuild(0), roster: adv, party: ['h1', 'h2', 'h3', 'h4'], sorties: 1,
      lastReport: { route: { kind: 'regional', id: 'mushroom_grotto' }, stop: 'done', floor: 10, floorsCleared: 10, deepest: 10, loot: { gold: 120, materials: { thread: 1 } }, text: '', awayMs: 600_000, xp: 20, levelUps: [] } };
    r = settleGuild(r, g);
    expect(r.gold).toBe(120); expect(r.materials.thread).toBe(1);
    expect(r.heroes.every(h => h.xp === 20)).toBe(true);
    expect(settleGuild(r, g)).toBe(r);
    expect(ROUTES.mushroom_grotto).toBeDefined();
  });
});

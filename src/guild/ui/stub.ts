/**
 * The Guild views' stand-in data and rules (dev page and tests), until H1's Guild engine lands: a roster, two
 * destinations (one regional route, the endless descent), an odds estimate, the tactics vocabulary and presets
 * (DESIGN §7.5), and the rule evaluator the preview uses (first enabled rule whose condition holds and whose action is
 * available; a basic attack otherwise). Copy is working text; ids are stable.
 */
import { CLASSES } from '../../v04/engine/data';
import type { Adventurer, Destination, GuildReturn, Odds, Party, SampleFight, Slot, Stats, TacticRule } from './types';

export const ROSTER: Adventurer[] = [
  { id: 'a1', classId: 'knight', level: 6, title: 'Shield-bearer' },
  { id: 'a2', classId: 'cleric', level: 5, title: 'Field medic' },
  { id: 'a3', classId: 'mage', level: 5, title: 'Hedge scholar' },
  { id: 'a4', classId: 'rogue', level: 4, title: 'Lockpick' },
  { id: 'a5', classId: 'ranger', level: 4, title: 'Tracker' },
  { id: 'a6', classId: 'barbarian', level: 3, title: 'Brawler' },
];
export const EMPTY_PARTY: Party = { front: [null, null], back: [null, null] };
export const STARTER_PARTY: Party = { front: ['a1', 'a6'], back: ['a2', 'a3'] };

export const DESTINATIONS: Destination[] = [
  { id: 'region-1', kind: 'regional', kit: 'sewer', floors: [1, 10], power: 900, minutesPerFloor: 4, drops: ['Thread', 'Spore cap', 'Iron scrap'] },
  { id: 'endless', kind: 'endless', kit: 'crypt', floors: [41, 50], power: 2400, minutesPerFloor: 6, drops: ['First-clear chest at floor 50', 'Boss sigil'] },
];

export const partyIds = (p: Party) => [...p.front, ...p.back].filter((x): x is string => !!x);
export const CLASS_NAME: Record<string, string> = { knight: 'Knight', mage: 'Mage', cleric: 'Cleric', rogue: 'Rogue', ranger: 'Ranger', barbarian: 'Barbarian', bard: 'Bard', paladin: 'Paladin' };

/** A stand-in power: base HP, attack and magic by class, grown by level; the back row counts its casters fully. */
export function partyPower(p: Party, roster: Adventurer[]): number {
  const by = new Map(roster.map(a => [a.id, a]));
  return partyIds(p).reduce((sum, id) => { const a = by.get(id)!, b = CLASSES[a.classId]!.base; return sum + Math.round((b.hp / 2 + b.atk * 4 + b.mag * 4) * (1 + 0.1 * (a.level - 1))); }, 0);
}
/** The stand-in estimate: power against the route's, a risk band, and the return time. */
export function oddsOf(p: Party, roster: Adventurer[], d: Destination): Odds {
  const n = partyIds(p).length, ratio = n ? partyPower(p, roster) / d.power : 0;
  const clearPct = n < 4 ? Math.round(Math.min(95, ratio * 60) * n / 4) : Math.round(Math.max(5, Math.min(95, 100 / (1 + Math.exp(-4 * (ratio - 0.9))))));
  return { clearPct, risk: clearPct >= 70 ? 'low' : clearPct >= 40 ? 'medium' : 'high', returnMin: (d.floors[1] - d.floors[0] + 1) * d.minutesPerFloor };
}

/** The tactics vocabulary: each id with its chip text. */
export const CONDITIONS: Record<string, string> = {
  always: 'Otherwise', ally_down: 'An ally is down', ally_low: 'An ally below 30%', allies_hurt: 'Two allies below 60%',
  // Harmful statuses (the lead: the presets' cleanse never fired; only Ink Blot was named): any, then each one.
  ally_status: 'An ally has a harmful status', ally_poison: 'An ally is poisoned', ally_burn: 'An ally is burning', ally_bleed: 'An ally is bleeding',
  ally_shock: 'An ally is shocked', ally_freeze: 'An ally is frozen', ally_ink: 'An ally has Ink Blot',
  boss: 'A boss is here', foe_healer: 'A foe can heal', foe_weak: 'A foe below 25%', self_low: 'My HP below 30%',
};
export const TARGETS: Record<string, string> = {
  self: 'Myself', ally_low: 'Lowest ally', ally_down: 'Fallen ally', ally_status: 'Afflicted ally', ally_ink: 'Ink-blotted ally', party: 'Whole party', foe_weak: 'Weakest foe', foe_healer: 'Foe healer', foe_boss: 'The boss', foe_any: 'Nearest foe', foes: 'Every foe',
};
export const ACTIONS: Record<string, string> = {
  attack: 'Basic attack', heal: 'Greater Heal', group_heal: 'Group Heal', revive: 'Revive', cleanse: 'Cleanse', bless: 'Defensive Blessing', strike: 'Power strike', execute: 'Finish off', guard: 'Guard', ultimate: 'Ultimate',
};

let n = 0;
const rule = (condition: string, target: string, action: string): TacticRule => ({ id: `r${++n}`, condition, target, action, enabled: true });
/** Presets every player has from the start (DESIGN §7.5): Balanced first. */
export const PRESETS: Record<string, () => TacticRule[]> = {
  Balanced: () => [rule('ally_down', 'ally_down', 'revive'), rule('ally_low', 'ally_low', 'heal'), rule('allies_hurt', 'party', 'group_heal'), rule('ally_status', 'ally_status', 'cleanse'), rule('boss', 'party', 'bless'), rule('always', 'foe_any', 'attack')],
  Aggressive: () => [rule('foe_weak', 'foe_weak', 'strike'), rule('foe_healer', 'foe_healer', 'strike'), rule('always', 'foe_any', 'attack')],
  Defensive: () => [rule('self_low', 'self', 'guard'), rule('ally_low', 'ally_low', 'heal'), rule('always', 'foe_any', 'attack')],
  'Boss Hunter': () => [rule('boss', 'foe_boss', 'ultimate'), rule('boss', 'foe_boss', 'strike'), rule('always', 'foe_any', 'attack')],
  'Treasure Hunter': () => [rule('foe_weak', 'foe_weak', 'attack'), rule('always', 'foe_any', 'attack')],
  'Experience Farming': () => [rule('always', 'foes', 'strike'), rule('always', 'foe_any', 'attack')],
  Survival: () => [rule('ally_down', 'ally_down', 'revive'), rule('self_low', 'self', 'guard'), rule('allies_hurt', 'party', 'group_heal'), rule('always', 'foe_any', 'attack')],
};

/** DESIGN §7.5's test encounter: one ally down, another at 22% with Ink Blot, Revive cooling down. */
export const SAMPLE: SampleFight = { allyDown: true, lowestAllyPct: 22, alliesBelow60: 2, allyInk: true, allyStatuses: ['ink_blot'], boss: false, foeHealer: true, weakestFoePct: 40, selfPct: 80, cooling: ['revive'] };

export function holds(condition: string, f: SampleFight): boolean {
  switch (condition) {
    case 'always': return true;
    case 'ally_down': return f.allyDown;
    case 'ally_low': return f.lowestAllyPct < 30;
    case 'allies_hurt': return f.alliesBelow60 >= 2;
    case 'ally_ink': return f.allyInk || !!f.allyStatuses?.includes('ink_blot');
    case 'ally_status': return f.allyInk || !!f.allyStatuses?.length;
    case 'ally_poison': case 'ally_burn': case 'ally_bleed': case 'ally_shock': case 'ally_freeze': return !!f.allyStatuses?.includes(condition.slice(5));
    case 'boss': return f.boss;
    case 'foe_healer': return f.foeHealer;
    case 'foe_weak': return f.weakestFoePct < 25;
    case 'self_low': return f.selfPct < 30;
    default: return false;
  }
}
/** Which rule fires (index), and why each rule above it was skipped; -1: none applies (a basic attack). */
export function firing(rules: TacticRule[], f: SampleFight): { index: number; skipped: { index: number; why: 'off' | 'condition' | 'cooling' }[] } {
  const skipped: { index: number; why: 'off' | 'condition' | 'cooling' }[] = [];
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i]!;
    if (!r.enabled) { skipped.push({ index: i, why: 'off' }); continue; }
    if (!holds(r.condition, f)) { skipped.push({ index: i, why: 'condition' }); continue; }
    if (f.cooling.includes(r.action)) { skipped.push({ index: i, why: 'cooling' }); continue; }
    return { index: i, skipped };
  }
  return { index: -1, skipped };
}

/** A stand-in adventurer's stats: the production class base, grown 10% a level. */
export function statsOf(a: Adventurer): Stats {
  const b = CLASSES[a.classId]!.base, g = 1 + 0.1 * (a.level - 1);
  return { hp: Math.round(b.hp * g), atk: Math.round(b.atk * g), mag: Math.round(b.mag * g), def: Math.round(b.def * g) };
}
/** The party's totals (the formation's compare line). */
export function partyStats(p: Party, roster: Adventurer[]): Stats {
  const by = new Map(roster.map(a => [a.id, a]));
  return partyIds(p).reduce((t, id) => { const s = statsOf(by.get(id)!); return { hp: t.hp + s.hp, atk: t.atk + s.atk, mag: t.mag + s.mag, def: t.def + s.def }; }, { hp: 0, atk: 0, mag: 0, def: 0 });
}
/** What moving `id` to a place would change: the party's stat deltas (zero for a swap inside the party). */
export function swapDelta(p: Party, roster: Adventurer[], id: string, to: Slot): Stats {
  const next: Party = { front: [...p.front], back: [...p.back] };
  const from = (['front', 'back'] as const).flatMap(row => [0, 1].map(i => ({ row, i: i as 0 | 1 }))).find(s => next[s.row][s.i] === id);
  const there = next[to.row][to.i];
  if (from) next[from.row][from.i] = there ?? null;
  next[to.row][to.i] = id;
  const a = partyStats(p, roster), b = partyStats(next, roster);
  return { hp: b.hp - a.hp, atk: b.atk - a.atk, mag: b.mag - a.mag, def: b.def - a.def };
}

/** A sample return (dev page and tests). */
export const SAMPLE_RETURN: GuildReturn = {
  destination: 'region-1', floorsCleared: 3, timeAwayMin: 12, stop: 'knockout', gold: 240, xp: 36,
  loot: [{ id: 'thread', name: 'Thread', count: 4 }, { id: 'spore', name: 'Spore cap', count: 2 }],
  levelUps: [{ id: 'a2', from: 5, to: 6 }], note: 'The cleric spent three turns reviving; a second healer would have kept the knight up.',
};

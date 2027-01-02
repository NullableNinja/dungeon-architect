/**
 * H1 fh-h1-021: the Guild engine in the shapes S2's views read (src/guild/ui/types.ts). The views keep their own copy
 * (chips, words); the rules, odds and results come from here, so the preview, live play and offline agree.
 * - Rules: S2's vocabulary ids <-> the engine's structured rules (fixed thresholds: an ally below 30%, two allies below
 *   60%, a foe below 25%, my HP below 30%). An id the engine doesn't know is skipped, never guessed.
 * - `firing`: the engine's own scan on S2's sample encounter.
 * - `oddsOf`: short sorties on the real production adapter (a few Guild seeds, cached), not a formula.
 * - The formation is the engine's party order: front row, then back row.
 */
import { pickAppearance } from '../v04/engine/appearances';
import { CLASSES } from '../v04/engine/data';
import type { ClassId } from '../v04/engine/types';
import { ENDLESS, GUILD, PRESETS, ROUTES } from './engine/content';
import { dispatch, endlessOpen, endlessStarts, settle, setParty } from './engine/guild';
import { scan, type TacticsContext, type Unit } from './engine/tactics';
import type { GuildState, PresetId, Role, Rule } from './engine/types';
import { ACTIONS, fromRule, toRule } from './vocab';
export { fromRule, toRule } from './vocab';
import { guildCombatPort, guildCombatWith, heroMaxHp, heroStats } from './combat';
import type { ModsOf } from '../roster/api';
import type { Adventurer, Destination, Odds, Party, SampleFight, TacticRule } from './ui/types';

/** A preset's rules for a role, in the views' shape (ids stable per preset, role and row). */
export const presetView = (preset: PresetId, role: Role): TacticRule[] => PRESETS[preset].rules[role].map((r, i) => fromRule(r, `${preset}-${role}-${i}`));
/** View rules as the engine's (unknown rows dropped). */
export const rulesOf = (vs: TacticRule[]): Rule[] => vs.map(toRule).filter((r): r is Rule => r !== null);

/** S2's sample encounter as the evaluator's context. */
function sampleContext(f: SampleFight): TacticsContext {
  const allies: Unit[] = [{ id: 'self', hpPct: f.selfPct, statuses: [] }];
  if (f.allyDown) allies.push({ id: 'down', hpPct: 0, down: true, statuses: [] });
  allies.push({ id: 'low', hpPct: f.lowestAllyPct, statuses: [...new Set([...(f.allyInk ? ['ink_blot'] : []), ...(f.allyStatuses ?? [])])] });
  for (let k = f.lowestAllyPct < 60 ? 1 : 0; k < f.alliesBelow60; k++) allies.push({ id: `hurt${k}`, hpPct: 55, statuses: [] });
  const enemies: Unit[] = [{ id: 'weak', hpPct: f.weakestFoePct, statuses: [] }];
  if (f.boss) enemies.push({ id: 'boss', hpPct: 100, boss: true, statuses: [] });
  if (f.foeHealer) enemies.push({ id: 'healer', hpPct: 100, role: 'healer', statuses: [] });
  const cooldowns = Object.fromEntries(f.cooling.map(a => [ACTIONS[a] ?? a, 1]));
  return { self: 'self', energy: 100, cooldowns, allies, enemies, partyStatuses: [] };
}
/** Which rule fires on the sample, and why each rule above it was skipped (-1: none, a basic attack). The engine's scan. */
export function firing(rules: TacticRule[], f: SampleFight): { index: number; skipped: { index: number; why: 'off' | 'condition' | 'cooling' }[] } {
  // Unknown rows can't fire: they count as 'condition' skips at their own index.
  const known = rules.map(toRule), map: number[] = [], engine: Rule[] = [];
  known.forEach((r, i) => { if (r) { map.push(i); engine.push(r); } });
  const s = scan(engine, sampleContext(f));
  const skipped = s.skipped.map(x => ({ index: map[x.index]!, why: x.why === 'energy' ? 'cooling' as const : x.why === 'target' ? 'condition' as const : x.why }));
  const unknown = known.flatMap((r, i) => (r ? [] : [{ index: i, why: 'condition' as const }]));
  const index = s.rule < 0 ? -1 : map[s.rule]!;
  return { index, skipped: [...skipped, ...unknown.filter(u => index < 0 || u.index < index)].sort((a, b) => a.index - b.index) };
}

// ---------------------------------------------------------------- roster and formation
const TITLES: Record<string, string[]> = {
  knight: ['Shield-bearer', 'Gate warden'], rogue: ['Lockpick', 'Night runner'], mage: ['Hedge scholar', 'Lamp reader'], cleric: ['Field medic', 'Bell keeper'],
  ranger: ['Tracker'], barbarian: ['Brawler'], bard: ['Tavern voice'], paladin: ['Oath-sworn'],
};
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
/** The roster as the views read it: a generated role title (no names, docs/103 q11) and the production look. */
export const adventurersOf = (g: GuildState): Adventurer[] => g.roster.map(a => {
  const titles = TITLES[a.classId] ?? ['Recruit'];
  return { id: a.id, classId: a.classId as ClassId, level: a.level, look: pickAppearance(a.classId as ClassId, a.id), title: titles[hash(a.id) % titles.length]! };
});
/** A hero's combat numbers (the formation's compare-on-swap). */
export const statsOf = (a: { classId: string; level: number }) => { const s = heroStats(a.classId, a.level); return { hp: Math.round(s.hp), atk: s.atk, mag: s.mag, def: s.def }; };
/** The row a class is built for: tanks and bruisers take hits in front; casters, healers and archers work from the back. */
export const rowFit = (classId: string): 'front' | 'back' => {
  const c = CLASSES[classId as ClassId];
  return !c || c.role === 'tank' || (c.role === 'bruiser' && !c.targetsBack) ? 'front' : 'back';
};
export const partyOf = (g: GuildState): Party => {
  const p = g.party;
  return p.length === 4 ? { front: [p[0]!, p[1]!], back: [p[2]!, p[3]!] } : { front: [null, null], back: [null, null] };
};
/** Set the formation (all four places filled), or the same state. */
export function withFormation(g: GuildState, p: Party): GuildState {
  const ids = [...p.front, ...p.back];
  return ids.every((x): x is string => !!x) ? setParty(g, ids) : g;
}

// ---------------------------------------------------------------- destinations, odds, the return
const minutesPerFloor = GUILD.floorMs / 60_000;
/** The power the views show: the same stand-in sum as the stub (HP/2 + 4·atk + 4·mag), from the production stats. */
const powerOf = (classId: string, level: number) => { const s = heroStats(classId, level); return Math.round(s.hp / 2 + s.atk * 4 + s.mag * 4); };
const STARTERS = ['knight', 'rogue', 'mage', 'cleric'];
const recommended = (level: number) => STARTERS.reduce((t, c) => t + powerOf(c, level), 0);
/** The grotto, and the endless block from the latest checkpoint once it is open (L-04). */
export function destinationsOf(g: GuildState): Destination[] {
  const start = Math.max(...endlessStarts(g)), r = ROUTES.mushroom_grotto!;
  const all: Destination[] = [
    { id: r.id, kind: 'regional', kit: 'sewer', floors: [1, r.floors], power: recommended(2), minutesPerFloor, drops: [r.material, 'Gold'] },
    { id: 'endless', kind: 'endless', kit: 'crypt', floors: [start, start + ENDLESS.bossEvery - 1], power: recommended(1 + 2 * Math.floor(start / 10)), minutesPerFloor,
      drops: [`First-clear prize at floor ${start + ENDLESS.bossEvery - 1}`, 'Gold'] },
  ];
  return endlessOpen(g) ? all : all.slice(0, 1); // L-04: the endless descent opens after the first grotto clear
}

export const ODDS_SEEDS = 8;
const oddsCache = new Map<string, Odds>();
/** The party's odds on a destination: `ODDS_SEEDS` short sorties on the real adapter from its first floor. `modsOf`: the
 *  roster's stat mods (training, gear, rarity), as a party playing from the roster fights with them (L-12). `reach`: the
 *  median floor the same sorties got to (the lower middle), so "Likely reaches floor 7 of 10" reads as progress. */
export function oddsOf(g: GuildState, p: Party, d: Destination, modsOf?: ModsOf): Odds {
  const returnMin = (d.floors[1] - d.floors[0] + 1) * minutesPerFloor;
  const ids = [...p.front, ...p.back];
  if (!ids.every((x): x is string => !!x)) return { clearPct: 0, risk: 'high', returnMin };
  const members = ids.map(id => g.roster.find(r => r.id === id)!);
  const key = JSON.stringify([d.id, d.floors, members.map(m => [m.classId, m.level, m.plan, modsOf?.(m.id) ?? null])]);
  const hit = oddsCache.get(key);
  if (hit) return hit;
  let cleared = 0;
  const reached: number[] = [];
  for (let k = 0; k < ODDS_SEEDS; k++) {
    let h: GuildState = setParty({ ...g, seed: `odds-${k}`, sortie: null, party: [] }, ids);
    const route = d.kind === 'regional' ? { kind: 'regional' as const, id: d.id } : { kind: 'endless' as const, start: d.floors[0] };
    h = dispatch(h, route, 'once', h.lastSettled, undefined, { maxHpOf: heroMaxHp, ...(modsOf ? { modsOf } : {}) });
    const floors = d.floors[1] - d.floors[0] + 1;
    const end = settle(h, h.lastSettled + GUILD.floorMs * floors, modsOf ? guildCombatWith(modsOf) : guildCombatPort).state;
    const rep = end.lastReport, deepest = rep?.deepest ?? end.sortie?.deepest ?? 0;
    if (d.kind === 'regional' ? rep?.stop === 'done' : deepest >= d.floors[1]) cleared++;
    // The floor the party got to: the one it fell on, else the deepest it cleared.
    reached.push(Math.min(d.floors[1], Math.max(d.floors[0], rep && rep.stop !== 'done' && rep.stop !== 'target' ? rep.floor : deepest)));
  }
  const sorted = [...reached].sort((a, b) => a - b), median = sorted[Math.floor((sorted.length - 1) / 2)]!;
  const clearPct = Math.round((100 * cleared) / ODDS_SEEDS);
  const odds: Odds = { clearPct, risk: clearPct >= 70 ? 'low' : clearPct >= 40 ? 'medium' : 'high', returnMin, reach: { floor: median, of: d.floors[1] } };
  oddsCache.set(key, odds);
  return odds;
}

/** S2's return beat, from the last report (null before the first return). */
export interface GuildReturn {
  destination: string; floorsCleared: number; deepest?: number; timeAwayMin: number;
  stop: 'done' | 'target' | 'knockout' | 'wipe' | 'two_wipes' | 'recalled'; loot: { id: string; name: string; count: number }[]; gold: number; xp: number;
  levelUps: { id: string; from: number; to: number }[]; note?: string;
}
export function guildReturn(g: GuildState): GuildReturn | null {
  const r = g.lastReport;
  if (!r) return null;
  return {
    destination: r.route.kind === 'regional' ? r.route.id : 'endless', floorsCleared: r.floorsCleared, deepest: r.deepest, timeAwayMin: r.awayMs / 60_000,
    stop: r.stop, loot: Object.entries(r.loot.materials).map(([id, count]) => ({ id, name: id, count })),
    gold: r.loot.gold, xp: r.xp, levelUps: r.levelUps, ...(r.note ? { note: r.note } : {}),
  };
}

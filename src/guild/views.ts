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
import { dispatch, endlessStarts, settle, setParty } from './engine/guild';
import { scan, type TacticsContext, type Unit } from './engine/tactics';
import type { ActionId, Condition, GuildState, PresetId, Role, Rule, TargetRule } from './engine/types';
import { guildCombatPort, heroMaxHp, heroStats } from './combat';
import type { Adventurer, Destination, Odds, Party, SampleFight, TacticRule } from './ui/types';

// ---------------------------------------------------------------- the vocabulary
const CONDITIONS: Record<string, Condition> = {
  always: { t: 'always' }, ally_down: { t: 'allyDown' }, ally_low: { t: 'allyHpBelow', pct: 30 }, allies_hurt: { t: 'alliesBelow', count: 2, pct: 60 },
  ally_ink: { t: 'allyHasStatus', status: 'ink_blot' }, boss: { t: 'bossPresent' }, foe_healer: { t: 'enemyRole', role: 'healer' },
  foe_weak: { t: 'enemyHpBelow', pct: 25 }, self_low: { t: 'selfHpBelow', pct: 30 },
};
const TARGETS: Record<string, TargetRule> = {
  self: 'self', ally_low: 'lowestAlly', ally_down: 'downAlly', ally_ink: 'statusAlly', party: 'party', foe_weak: 'weakestEnemy',
  foe_healer: 'healerEnemy', foe_boss: 'boss', foe_any: 'frontEnemy', foes: 'allEnemies',
};
const ACTIONS: Record<string, ActionId> = {
  attack: 'attack', heal: 'greater_heal', group_heal: 'group_heal', revive: 'revive', cleanse: 'cleanse', bless: 'blessing',
  strike: 'strike', guard: 'guard', ultimate: 'ultimate', execute: 'execute',
};
const invert = <T extends string>(m: Record<string, T>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k])) as Record<T, string>;
const ACTION_ID = invert(ACTIONS), TARGET_ID = invert(TARGETS);
const conditionId = (c: Condition): string | undefined => {
  if (c.t === 'bossPresent') return 'boss'; // "and the party isn't blessed" reads as the boss chip
  return Object.entries(CONDITIONS).find(([, v]) => JSON.stringify(v) === JSON.stringify(c))?.[0];
};

/** A view rule as an engine rule, or null when any id is unknown (it is skipped). */
export function toRule(v: TacticRule): Rule | null {
  const when = CONDITIONS[v.condition], target = TARGETS[v.target], action = ACTIONS[v.action];
  if (!when || !target || !action) return null;
  return { when, target, action, ...(v.enabled ? {} : { off: true }) };
}
/** An engine rule as a view rule. */
export function fromRule(r: Rule, id: string): TacticRule {
  return { id, condition: conditionId(r.when) ?? 'always', target: TARGET_ID[r.target] ?? 'foe_any', action: ACTION_ID[r.action] ?? 'attack', enabled: !r.off };
}
/** A preset's rules for a role, in the views' shape (ids stable per preset, role and row). */
export const presetView = (preset: PresetId, role: Role): TacticRule[] => PRESETS[preset].rules[role].map((r, i) => fromRule(r, `${preset}-${role}-${i}`));
/** View rules as the engine's (unknown rows dropped). */
export const rulesOf = (vs: TacticRule[]): Rule[] => vs.map(toRule).filter((r): r is Rule => r !== null);

/** S2's sample encounter as the evaluator's context. */
function sampleContext(f: SampleFight): TacticsContext {
  const allies: Unit[] = [{ id: 'self', hpPct: f.selfPct, statuses: [] }];
  if (f.allyDown) allies.push({ id: 'down', hpPct: 0, down: true, statuses: [] });
  allies.push({ id: 'low', hpPct: f.lowestAllyPct, statuses: f.allyInk ? ['ink_blot'] : [] });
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
/** The grotto and the endless block from the latest checkpoint. */
export function destinationsOf(g: GuildState): Destination[] {
  const start = Math.max(...endlessStarts(g)), r = ROUTES.mushroom_grotto!;
  return [
    { id: r.id, kind: 'regional', kit: 'sewer', floors: [1, r.floors], power: recommended(2), minutesPerFloor, drops: [r.material, 'Gold'] },
    { id: 'endless', kind: 'endless', kit: 'crypt', floors: [start, start + ENDLESS.bossEvery - 1], power: recommended(1 + 2 * Math.floor(start / 10)), minutesPerFloor,
      drops: [`First-clear prize at floor ${start + ENDLESS.bossEvery - 1}`, 'Gold'] },
  ];
}

export const ODDS_SEEDS = 8;
const oddsCache = new Map<string, Odds>();
/** The party's odds on a destination: `ODDS_SEEDS` short sorties on the real adapter from its first floor. */
export function oddsOf(g: GuildState, p: Party, d: Destination): Odds {
  const returnMin = (d.floors[1] - d.floors[0] + 1) * minutesPerFloor;
  const ids = [...p.front, ...p.back];
  if (!ids.every((x): x is string => !!x)) return { clearPct: 0, risk: 'high', returnMin };
  const members = ids.map(id => g.roster.find(r => r.id === id)!);
  const key = JSON.stringify([d.id, d.floors, members.map(m => [m.classId, m.level, m.plan])]);
  const hit = oddsCache.get(key);
  if (hit) return hit;
  let cleared = 0;
  for (let k = 0; k < ODDS_SEEDS; k++) {
    let h: GuildState = setParty({ ...g, seed: `odds-${k}`, sortie: null, party: [] }, ids);
    const route = d.kind === 'regional' ? { kind: 'regional' as const, id: d.id } : { kind: 'endless' as const, start: d.floors[0] };
    h = dispatch(h, route, 'once', h.lastSettled, undefined, { maxHpOf: heroMaxHp });
    const floors = d.floors[1] - d.floors[0] + 1;
    const end = settle(h, h.lastSettled + GUILD.floorMs * floors, guildCombatPort).state;
    const rep = end.lastReport, deepest = rep?.deepest ?? end.sortie?.deepest ?? 0;
    if (d.kind === 'regional' ? rep?.stop === 'done' : deepest >= d.floors[1]) cleared++;
  }
  const clearPct = Math.round((100 * cleared) / ODDS_SEEDS);
  const odds: Odds = { clearPct, risk: clearPct >= 70 ? 'low' : clearPct >= 40 ? 'medium' : 'high', returnMin };
  oddsCache.set(key, odds);
  return odds;
}

/** S2's return beat, from the last report (null before the first return). */
export interface GuildReturn {
  destination: string; floorsCleared: number; deepest?: number; timeAwayMin: number;
  stop: 'done' | 'target' | 'knockout' | 'wipe' | 'two_wipes'; loot: { id: string; name: string; count: number }[]; gold: number; xp: number;
  levelUps: { id: string; from: number; to: number }[]; note?: string;
}
export function guildReturn(g: GuildState): GuildReturn | null {
  const r = g.lastReport;
  if (!r) return null;
  return {
    destination: r.route.kind === 'regional' ? r.route.id : 'endless', floorsCleared: r.floorsCleared, deepest: r.deepest, timeAwayMin: r.awayMs / 60_000,
    stop: r.stop === 'recalled' ? 'done' : r.stop, loot: Object.entries(r.loot.materials).map(([id, count]) => ({ id, name: id, count })),
    gold: r.loot.gold, xp: r.xp, levelUps: r.levelUps, ...(r.note ? { note: r.note } : {}),
  };
}

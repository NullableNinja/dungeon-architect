/**
 * K1, M4 Guild shell (the lead): the pure half, over H1's Guild engine (src/guild/engine) and its view bridge
 * (src/guild/views.ts). The engine settles game time itself (a floor every GUILD.floorMs, the same code online and away,
 * capped, rewind-safe); the shell decides when to settle, what the player did, when to save, and when the return beat
 * shows (once per sortie that came home).
 */
import { dispatch, newGuild, recall, setParty, settle } from '../../../guild/engine/guild';
import { ENDLESS, GUILD, ROUTES } from '../../../guild/engine/content';
import { GUILD_KEY, readGuild, serializeGuild } from '../../../guild/engine/save';
import type { Fighter, GuildState, PresetId, RouteRef } from '../../../guild/engine/types';
import { guildCombat, guildCombatPort, heroMaxHp, type GuildFight } from '../../../guild/combat';
import type { Destination, RepeatPolicy } from '../../../guild/ui/types';
import type { GuildStageBattle } from '../../../guild/ui/battle/rules';
import { fromRule, rowFit } from '../../../guild/views';
import type { KV } from '../store';

/** How often the open Guild settles (ms) and how often it saves while open (ms). */
export const GUILD_TICK_MS = 1000, GUILD_SAVE_MS = 2000;
/** The sorties whose return beat the player has seen (the beat shows once per sortie that came home). */
export const BEAT_KEY = 'da:guild:beat:1';

/** Open the Guild at `now`: the saved one settled to now (floors fought while away), or a new one. */
export function openGuild(kv: KV, now: number): { state: GuildState; failed?: true } {
  const r = readGuild(kv.getItem(GUILD_KEY));
  if (!r.state) return { state: startingParty(newGuild(now, `guild-${now.toString(36)}`)), ...(r.failure && r.failure !== 'empty' ? { failed: true as const } : {}) };
  return { state: tickGuild(r.state, now) };
}
/** A new Guild's party: its four starting recruits, fronts (tanks, melee) in front and the rest behind (H1's rowFit). */
export function startingParty(g: GuildState): GuildState {
  if (g.party.length === 4) return g;
  const ids = g.roster.slice(0, 4), front = ids.filter(a => rowFit(a.classId) === 'front'), back = ids.filter(a => rowFit(a.classId) !== 'front');
  while (front.length < 2 && back.length > 2) front.push(back.shift()!);
  while (back.length < 2 && front.length > 2) back.unshift(front.pop()!);
  return setParty(g, [...front, ...back].map(a => a.id));
}
/** Settle to `now` (the same state when no time passed). */
export const tickGuild = (g: GuildState, now: number): GuildState => settle(g, now, guildCombatPort).state;

export const saveGuild = (kv: KV, g: GuildState): void => kv.setItem(GUILD_KEY, serializeGuild(g));
export const peekGuild = (kv: KV): GuildState | null => readGuild(kv.getItem(GUILD_KEY)).state;
/** Whether the last return's beat is still to show (a sortie came home since the player last saw one). */
export const beatDue = (kv: KV, g: GuildState): boolean => !!g.lastReport && !g.sortie && g.sorties > Number(kv.getItem(BEAT_KEY) ?? 0);
export const beatSeen = (kv: KV, g: GuildState): void => kv.setItem(BEAT_KEY, String(g.sorties));

/** The engine route for a destination card. */
export const routeOf = (d: Destination): RouteRef => (d.kind === 'regional' ? { kind: 'regional', id: d.id } : { kind: 'endless', start: d.floors[0] });
/** Send the party: `until_target` on a regional route aims for three more of its material (the Blacksmith pin is M5). */
export function send(g: GuildState, d: Destination, policy: RepeatPolicy, now: number): GuildState {
  const r = d.kind === 'regional' ? ROUTES[d.id] : undefined;
  const target = policy === 'until_target' && r ? { material: r.material, count: (g.materials[r.material] ?? 0) + 3 } : undefined;
  return dispatch(tickGuild(g, now), routeOf(d), policy === 'until_target' && !target ? 'once' : policy, now, target, { maxHpOf: heroMaxHp });
}
/** Bring the party home now (what it earned is banked). */
export const recallParty = (g: GuildState, now: number): GuildState => recall(g, now, guildCombatPort);

/** A party member's plan: a preset, or an edited copy of its rules. */
export function withPlan(g: GuildState, id: string, preset: PresetId, rules?: GuildState['roster'][number]['plan']['rules']): GuildState {
  return { ...g, roster: g.roster.map(a => (a.id === id ? { ...a, plan: rules ? { preset, rules } : { preset } } : a)), seq: g.seq + 1 };
}

/** The sortie's next floor, and when it is fought (game time, ms), or null when the party is home. */
export function nextFloor(g: GuildState): { floor: number; at: number; boss: boolean; route: string } | null {
  const s = g.sortie;
  if (!s) return null;
  const regional = s.route.kind === 'regional' ? ROUTES[s.route.id] : null;
  const boss = regional ? s.floor >= regional.floors : s.floor % ENDLESS.bossEvery === 0;
  return { floor: s.floor, at: g.lastSettled + Math.max(0, GUILD.floorMs - s.clockMs), boss, route: regional ? regional.id : 'endless' };
}
/** When a regional sortie is expected home (no wipe; `once` only), in game time, or null (endless or a repeat). */
export function expectedBack(g: GuildState): number | null {
  const s = g.sortie;
  if (!s || s.route.kind !== 'regional' || s.policy !== 'once') return null;
  const left = ROUTES[s.route.id]!.floors - s.floor + 1;
  return g.lastSettled + Math.max(0, GUILD.floorMs - s.clockMs) + (left - 1) * GUILD.floorMs;
}
/**
 * "Watch a floor": the fight the engine will play for the next floor, from the same inputs (the snapshot with carried
 * HP and energy, the route's foes, the same seed), so watching never changes the outcome or the state.
 */
export function watchFloor(g: GuildState): (GuildFight & { battle: GuildStageBattle }) | null {
  const s = g.sortie;
  if (!s) return null;
  const regional = s.route.kind === 'regional' ? ROUTES[s.route.id]! : null;
  const foes = regional ? regional.foes(s.floor) : ENDLESS.foes(s.floor);
  const fighters: Fighter[] = s.snapshot.map((m, i) => ({ ...m, hp: s.hp[i]!, energy: s.energy[i]! }));
  const out = guildCombat.fight(fighters, foes, `${g.seed}:${s.id}:f${s.floor}:r${s.runs}`);
  return { ...out, battle: stageBattle(out, fighters) };
}
/**
 * H1's fight stage in the shape S5's GuildBattle reads: its tactic tag is `{ index (1-based; 0 = no rule), action,
 * target }` in S2's vocabulary, where the engine tags `{ hero, rule (0-based; -1 = none), action }`. The target is the
 * rule's own target kind, read from the hero's rules through H1's `fromRule`.
 */
export function stageBattle(f: GuildFight, party: readonly Fighter[]): GuildStageBattle {
  const rulesOf = new Map(party.map(m => [m.id, m.rules]));
  return { ...f.stage, events: f.stage.events.map(e => {
    if (!e.tactic) return e as GuildStageBattle['events'][number];
    const { tactic, ...rest } = e, rule = rulesOf.get(tactic.hero)?.[tactic.rule];
    return { ...rest, tactic: { index: tactic.rule + 1, action: tactic.action, target: rule ? fromRule(rule, 'w').target : 'frontEnemy' } };
  }) } as GuildStageBattle;
}

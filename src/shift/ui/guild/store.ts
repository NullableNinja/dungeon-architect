/**
 * K1, M4 Guild shell (the lead): the pure half, over H1's Guild engine (src/guild/engine) and its view bridge
 * (src/guild/views.ts). The engine settles game time itself (a floor every GUILD.floorMs, the same code online and away,
 * capped, rewind-safe); the shell decides when to settle, what the player did, when to save, and when the return beat
 * shows (once per sortie that came home).
 */
import { dispatch, newGuild, recall, setParty, settleSome } from '../../../guild/engine/guild';
import { ENDLESS, GUILD, ROUTES } from '../../../guild/engine/content';
import { GUILD_KEY, readGuild, serializeGuild } from '../../../guild/engine/save';
import type { Fighter, GuildState, PresetId, RouteRef } from '../../../guild/engine/types';
import { guildCombat, guildCombatPort, guildCombatWith, heroMaxHp, type GuildFight } from '../../../guild/combat';
import type { GuildCombatPort } from '../../../guild/engine/types';
import { modsFrom, type ModsOf } from '../../../roster/api';
import { adventurersFromRoster } from '../../../roster/adapters/guild';
import type { RosterState } from '../../../roster/engine/types';
import type { Destination, RepeatPolicy } from '../../../guild/ui/types';
import type { GuildStageBattle } from '../../../guild/ui/battle/rules';
import { rowFit } from '../../../guild/views';
import type { KV } from '../store';

/** How often the open Guild settles (ms) and how often it saves while open (ms). */
export const GUILD_TICK_MS = 1000, GUILD_SAVE_MS = 2000;
/** The sorties whose return beat the player has seen (the beat shows once per sortie that came home). */
export const BEAT_KEY = 'da:guild:beat:1';

/** M5: the fights play the shared roster's stat mods (training, forms, gear). Set by the shell when it reads the roster;
 *  the plain port until then (and in tests). */
let fights: { port: GuildCombatPort; stage: typeof guildCombat; modsOf?: ModsOf } = { port: guildCombatPort, stage: guildCombat };
export function playWith(r: RosterState | null): void {
  const modsOf = r ? modsFrom(r) : undefined, c = modsOf ? guildCombatWith(modsOf) : guildCombat;
  fights = { port: r ? c : guildCombatPort, stage: c, ...(modsOf ? { modsOf } : {}) };
}
/** M5: the Guild's adventurers are the shared roster's heroes (their levels); each keeps the plan the Guild gave it.
 *  A party that names someone no longer on the roster (a save from before M5) is drawn again, when the party is home. */
export function withRoster(g: GuildState, r: RosterState): GuildState {
  const plans = Object.fromEntries(g.roster.map(a => [a.id, a.plan]));
  const roster = adventurersFromRoster(r, plans);
  const same = roster.length === g.roster.length && roster.every((a, i) => { const b = g.roster[i]!; return a.id === b.id && a.level === b.level && a.xp === b.xp && a.classId === b.classId; });
  if (same) return g;
  const next: GuildState = { ...g, roster, seq: g.seq + 1 };
  if (g.sortie || g.party.every(id => roster.some(a => a.id === id))) return next;
  return startingParty({ ...next, party: [] });
}

/** Open the Guild at `now`: the saved one settled to now (floors fought while away), or a new one. */
export function openGuild(kv: KV, now: number, roster?: RosterState): { state: GuildState; failed?: true; catchingUp?: true } {
  const r = readGuild(kv.getItem(GUILD_KEY));
  if (!r.state) { const g = newGuild(now, `guild-${now.toString(36)}`); return { state: startingParty(roster ? withRoster({ ...g, party: [] }, roster) : g), ...(r.failure && r.failure !== 'empty' ? { failed: true as const } : {}) }; }
  const s = stepGuild(r.state, now), g = s.state;
  return { state: roster ? withRoster(g, roster) : g, ...(s.done ? {} : { catchingUp: true as const }) };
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
/** M8 (H1's settleSome): at most this many floors are fought per call, so a long absence (up to 8 h, some 480 floors)
 *  is caught up a slice per frame instead of in one long task; called until done, it ends where one settle does. */
export const CATCH_UP_FLOORS = 20;
/** One slice toward `now`: the state, and whether it has reached `now`. */
export const stepGuild = (g: GuildState, now: number, maxFloors = CATCH_UP_FLOORS): { state: GuildState; done: boolean } => {
  const r = settleSome(g, now, fights.port, maxFloors); return { state: r.state, done: r.done };
};
/** Settle toward `now`, one slice at most (a clock tick needs one floor at most; a long absence takes several calls). */
export const tickGuild = (g: GuildState, now: number): GuildState => stepGuild(g, now).state;

export const saveGuild = (kv: KV, g: GuildState): void => kv.setItem(GUILD_KEY, serializeGuild(g));
export const peekGuild = (kv: KV): GuildState | null => readGuild(kv.getItem(GUILD_KEY)).state;
/** Whether the last return's beat is still to show (a sortie came home since the player last saw one). */
export const beatDue = (kv: KV, g: GuildState): boolean => !!g.lastReport && !g.sortie && g.sorties > Number(kv.getItem(BEAT_KEY) ?? 0);
export const beatSeen = (kv: KV, g: GuildState): void => kv.setItem(BEAT_KEY, String(g.sorties));

/** The engine route for a destination card. */
export const routeOf = (d: Destination): RouteRef => (d.kind === 'regional' ? { kind: 'regional', id: d.id } : { kind: 'endless', start: d.floors[0] });
/** Send the party (DA-046: the snapshot keeps the roster's mods, and max HP includes them): `until_target` on a regional route aims for three more of its material (the Blacksmith pin is M5). */
export function send(g: GuildState, d: Destination, policy: RepeatPolicy, now: number, busy?: (id: string) => boolean): GuildState {
  const r = d.kind === 'regional' ? ROUTES[d.id] : undefined;
  const target = policy === 'until_target' && r ? { material: r.material, count: (g.materials[r.material] ?? 0) + 3 } : undefined;
  return dispatch(tickGuild(g, now), routeOf(d), policy === 'until_target' && !target ? 'once' : policy, now, target, { maxHpOf: heroMaxHp, ...(fights.modsOf ? { modsOf: fights.modsOf } : {}), ...(busy ? { busy } : {}) }); // L-18: nobody who is elsewhere
}
/** Bring the party home now (what it earned is banked). */
export const recallParty = (g: GuildState, now: number): GuildState => recall(g, now, fights.port);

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
/** When a regional sortie is expected home (no wipe; `once` only), in game time, or null (endless or a repeat): the
 *  engine's own `expectedBack`, which the map's Guild line shares. */
export { expectedBack } from '../../../guild/engine/guild';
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
  const out = fights.stage.fight(fighters, foes, `${g.seed}:${s.id}:f${s.floor}:r${s.runs}`);
  return { ...out, battle: stageBattle(out, fighters) };
}
/** H1's fight stage for S5's GuildBattle: the engine now tags each action in S5's shape ({ index, action, target }), so
 *  it passes straight through (the party is kept in the signature for the callers). */
export function stageBattle(f: GuildFight, _party: readonly Fighter[]): GuildStageBattle {
  return f.stage as GuildStageBattle;
}

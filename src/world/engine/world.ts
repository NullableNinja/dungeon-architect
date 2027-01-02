/**
 * The world engine (M6; DA-020, DA-055, DA-056). Pure:
 * - `readFacts` reads each mode's own save through that mode's own reader (never writes; a broken save reads as absent);
 * - `unlocksOf` applies the provisional rules (a place with a save of its own is always open: never lock progress away);
 * - `placesOf` gives S7's map its place states: facts only, nothing ranked or recommended;
 * - `journal` lists the story beats whose conditions hold, new until seen; a beat never gates a mode (DA-056);
 * - the world's own save (`da:world:1`) holds only which beats were seen.
 */
import { BOARDS } from '../../shift/engine/boards';
import { PROFILE_KEY, SHIFT_KEY, readProfile, readShift } from '../../shift/engine/save';
import { EXPEDITION_PROFILE_KEY, TRIP_KEY, readExpeditionProfile, readTrip } from '../../expedition/engine/save';
import { GUILD_KEY, readGuild } from '../../guild/engine/save';
import { expectedBack, projectReturn } from '../../guild/engine/guild';
import type { GuildCombatPort, GuildState } from '../../guild/engine/types';
import { ENTERPRISE_KEY, readEnterprise } from '../../enterprise/engine/save';
import { formatRevenue } from '../../enterprise/sim/economy';
import { ROSTER_KEY, readRoster } from '../../roster/engine/save';
import { PLACES, THREADS, UNLOCKS, type Condition, type PlaceId, type WorldMode } from './content';
import { newerSaves } from '../../saves/guard';

export interface Reader { getItem(k: string): string | null }
export interface WorldFacts {
  defense: { exists: boolean; clears: number; threat: number; inProgress: { lap: number; laps: number } | null };
  expedition: { exists: boolean; trips: number; clears: number; bestDay: number; inProgress: { day: number; days: number } | null };
  guild: { exists: boolean; sorties: number; endlessBest: number; /** L-18: regional routes cleared at least once (ids); optional for facts built by hand. */ cleared?: string[]; grottoCleared?: boolean; /** `backAt`: the planned return (shown); `homeAt`: the projected actual return (the party is home once it has passed). */
    away: { floor: number; backAt?: number; homeAt?: number } | null; returned: boolean };
  enterprise: { exists: boolean; open: number; restarts: number; revenue: number };
  roster: { exists: boolean; heroLevel: number; /** L-18: the highest level of any unit, hero or monster (optional for facts built by hand: the hero level). */ unitLevel?: number; heroes: number; monsters: number };
  /** Places whose save is from a newer build (the lead: a fact on the map; the mode opens read-only). */
  newer?: PlaceId[];
  /** The game time the facts were read at, when the shell gave one (for "back in N min"). */
  now?: number;
}
/** Each place's saves (a newer build's save in any of them marks the place). */
const PLACE_KEYS: Record<PlaceId, string[]> = { gate: [SHIFT_KEY, PROFILE_KEY], road: [TRIP_KEY, EXPEDITION_PROFILE_KEY], guild: [GUILD_KEY], district: [ENTERPRISE_KEY], forge: [ROSTER_KEY] };
const safe = <T>(f: () => T): T | null => { try { return f() ?? null; } catch { return null; } };

function guildAway(g: GuildState, opts: { now?: number; guildPort?: GuildCombatPort }): NonNullable<WorldFacts['guild']['away']> {
  if (opts.now === undefined) return { floor: g.sortie!.floor };
  const back = safe(() => expectedBack(g)), home = opts.guildPort ? safe(() => projectReturn(g, opts.guildPort!)) : null;
  return { floor: g.sortie!.floor, ...(back !== null ? { backAt: back } : {}), ...(home !== null ? { homeAt: home } : {}) };
}

/** `now` and `guildPort` are optional: with both, the Guild's projected return time is read too (`projectReturn`). */
export function readFacts(kv: Reader, opts: { now?: number; guildPort?: GuildCombatPort } = {}): WorldFacts {
  const get = (k: string) => safe(() => kv.getItem(k));
  const shift = safe(() => readShift(get(SHIFT_KEY)).state), prof = get(PROFILE_KEY) ? safe(() => readProfile(get(PROFILE_KEY))) : null;
  const trip = safe(() => readTrip(get(TRIP_KEY)).state), eprof = get(EXPEDITION_PROFILE_KEY) ? safe(() => readExpeditionProfile(get(EXPEDITION_PROFILE_KEY))) : null;
  const guild = safe(() => readGuild(get(GUILD_KEY)).state), ent = safe(() => readEnterprise(get(ENTERPRISE_KEY)).state), roster = safe(() => readRoster(get(ROSTER_KEY)).state);
  return {
    defense: { exists: !!(shift || prof), clears: prof?.clears ?? 0, threat: prof?.threat ?? 0,
      inProgress: shift && shift.phase.t !== 'report' ? { lap: Math.min(shift.lap + 1, BOARDS[shift.boardId]?.laps ?? 5), laps: BOARDS[shift.boardId]?.laps ?? 5 } : null },
    expedition: { exists: !!(trip || eprof), trips: eprof?.trips ?? 0, clears: eprof?.clears ?? 0, bestDay: eprof?.bestDay ?? 0,
      inProgress: trip && trip.phase.t !== 'report' ? { day: Math.max(1, trip.day), days: trip.days } : null },
    guild: { exists: !!guild, sorties: guild?.sorties ?? 0, endlessBest: guild?.records.endlessBest ?? 0,
      cleared: (guild?.records.firstClears ?? []).filter(c => c.endsWith(':clear')).map(c => c.slice(0, -':clear'.length)), grottoCleared: !!guild?.records.firstClears.includes('mushroom_grotto:clear'), returned: !!guild?.lastReport && !guild.sortie,
      away: guild?.sortie ? guildAway(guild, opts) : null },
    enterprise: { exists: !!ent, open: ent ? Object.values(ent.econ.ops).filter(o => o.level > 0).length : 0, restarts: ent?.econ.restarts ?? 0, revenue: ent?.econ.cash ?? 0 },
    roster: { exists: !!roster, heroLevel: roster ? Math.max(1, ...roster.heroes.map(h => h.level)) : 1, unitLevel: roster ? Math.max(1, ...roster.heroes.map(h => h.level), ...roster.monsters.map(m => m.level)) : 1, heroes: roster?.heroes.length ?? 0, monsters: roster?.monsters.length ?? 0 },
    ...(opts.now !== undefined ? { now: opts.now } : {}),
    ...(() => { const keys = safe(() => newerSaves(kv)) ?? [], newer = PLACES.map(p => p.id).filter(id => PLACE_KEYS[id].some(k => keys.includes(k))); return newer.length ? { newer } : {}; })(),
  };
}

/** `visited`: places the player has opened at least once (the map's "New" until then; absent in older saves). */
/** `presence` (S7's Welcome-back rule, moved here from da:world:presence:1): when the game last went away (hidden or
 *  closed) and which of those leavings has been welcomed (ms; absent until the first). */
export interface WorldState { v: 1; seen: string[]; visited?: PlaceId[]; presence?: { left: number | null; welcomed: number | null } }
export const WORLD_KEY = 'da:world:1';
export const newWorld = (): WorldState => ({ v: 1, seen: [] });

export function holds(c: Condition, f: WorldFacts, w: WorldState = newWorld()): boolean {
  switch (c.t) {
    case 'always': return true;
    case 'defenseClears': return f.defense.clears >= c.n;
    case 'defenseThreat': return f.defense.threat >= c.n;
    case 'heroLevel': return f.roster.heroLevel >= c.n;
    case 'unitLevel': return (f.roster.unitLevel ?? f.roster.heroLevel) >= c.n;
    case 'guildCleared': return (f.guild.cleared ?? []).includes(c.route);
    case 'tripClears': return f.expedition.clears >= c.n;
    case 'tripBestDay': return f.expedition.bestDay >= c.n;
    case 'guildSorties': return f.guild.sorties >= c.n;
    case 'guildDeepest': return f.guild.endlessBest >= c.n;
    case 'enterpriseOpen': return f.enterprise.open >= c.n;
    case 'enterpriseRestarts': return f.enterprise.restarts >= c.n;
    case 'seen': return w.seen.includes(c.beat);
    case 'all': return c.of.every(x => holds(x, f, w));
    case 'any': return c.of.some(x => holds(x, f, w));
  }
}

const MODE_OF: Record<PlaceId, Exclude<keyof WorldFacts, 'now' | 'newer'>> = { gate: 'defense', road: 'expedition', district: 'enterprise', guild: 'guild', forge: 'roster' };
/** Each place: open, or locked with the reason. A place whose mode already has a save (a newer build's too) is always open. */
export function unlocksOf(f: WorldFacts): Record<PlaceId, { open: boolean; why?: string }> {
  const out = {} as Record<PlaceId, { open: boolean; why?: string }>;
  for (const p of PLACES) {
    const u = UNLOCKS[p.id], open = f[MODE_OF[p.id]].exists || !!f.newer?.includes(p.id) || holds(u.when, f);
    out[p.id] = open ? { open } : { open, why: u.why };
  }
  return out;
}

/** S7's place state (src/world/ui/places.ts), plus `locked` (the reason) when a place isn't open yet. */
/** The lead's line for a place whose save is from a newer build. */
export const NEWER_LINE = 'Saved by a newer version · update to keep playing';
export interface PlaceState { id: PlaceId; mode: WorldMode; name: string; line: string; busy: boolean; flag?: string; locked?: string }
export function placesOf(f: WorldFacts, u = unlocksOf(f)): PlaceState[] {
  return PLACES.map(p => {
    const s: PlaceState = { id: p.id, mode: p.mode, name: p.name, line: p.idle, busy: false, ...(u[p.id].open ? {} : { locked: u[p.id].why! }) };
    if (f.newer?.includes(p.id)) return { ...s, line: NEWER_LINE };
    switch (p.id) {
      case 'gate':
        if (f.defense.inProgress) return { ...s, busy: true, line: `Shift in progress · lap ${f.defense.inProgress.lap} of ${f.defense.inProgress.laps}` };
        // S7's line after a lost first shift: what a clear opens (while the Guild is still locked).
        return f.defense.exists && f.defense.clears === 0 && !u.guild.open ? { ...s, line: 'Not cleared yet · a clear opens the Guild Hall' } : s;
      case 'road': return f.expedition.inProgress ? { ...s, busy: true, line: `Trip in progress · day ${f.expedition.inProgress.day} of ${f.expedition.inProgress.days}` } : s;
      case 'district': return f.enterprise.exists ? { ...s, busy: f.enterprise.open > 0, line: `Revenue ${formatRevenue(f.enterprise.revenue)} · ${f.enterprise.open} business${f.enterprise.open === 1 ? '' : 'es'} open` } : s;
      case 'guild': {
        const a = f.guild.away;
        // The projected return has passed: the party is home (the Guild banks it when it next settles).
        if (a && a.homeAt !== undefined && f.now !== undefined && f.now >= a.homeAt) return { ...s, line: 'Party home', flag: 'Party back' };
        if (a) return { ...s, busy: true, line: a.backAt !== undefined && f.now !== undefined ? `Party away · back in ${Math.max(1, Math.ceil((a.backAt - f.now) / 60_000))} min` : `Party away · floor ${a.floor}` };
        return f.guild.returned ? { ...s, line: 'Party home', flag: 'Party back' } : s;
      }
      case 'forge': return f.roster.exists ? { ...s, line: `${f.roster.heroes} hero${f.roster.heroes === 1 ? '' : 'es'} · ${f.roster.monsters} monster${f.roster.monsters === 1 ? '' : 's'}` } : s;
    }
  });
}

/** A journal entry: an open beat, in thread order, `new` until the player has seen it (a fact, not advice). */
export interface JournalEntry { thread: string; title: string; beat: string; text: string; place: PlaceId | null; new: boolean }
export function journal(f: WorldFacts, w: WorldState): JournalEntry[] {
  return THREADS.flatMap(t => t.beats.filter(b => holds(b.when, f, w)).map(b => ({ thread: t.id, title: t.title, beat: b.id, text: b.text, place: b.place, new: !w.seen.includes(b.id) })));
}
/** The player has read a beat (once). */
export const markSeen = (w: WorldState, beat: string): WorldState =>
  w.seen.includes(beat) || !THREADS.some(t => t.beats.some(b => b.id === beat)) ? w : { ...w, seen: [...w.seen, beat] };

/** S7's story thread (src/world/ui/threads.ts): the open beats' facts oldest first; `fresh` when one opened since the
 *  journal was last read; `closed` when every beat of the thread is open; `place` the latest beat's place. */
export interface StoryThread { id: string; title: string; facts: string[]; place?: PlaceId; fresh?: boolean; closed?: boolean }
export function threadsOf(f: WorldFacts, w: WorldState): StoryThread[] {
  return THREADS.flatMap(t => {
    const open = t.beats.filter(b => holds(b.when, f, w));
    if (!open.length) return [];
    const place = [...open].reverse().find(b => b.place)?.place;
    return [{ id: t.id, title: t.title, facts: open.map(b => b.text), ...(place ? { place } : {}), fresh: open.some(b => !w.seen.includes(b.id)), closed: open.length === t.beats.length }];
  });
}
/** The journal was opened: every beat open now counts as read (S7's `markJournalRead`). */
export function markJournalRead(w: WorldState, f: WorldFacts): WorldState {
  const open = THREADS.flatMap(t => t.beats.filter(b => holds(b.when, f, w)).map(b => b.id)).filter(id => !w.seen.includes(id));
  return open.length ? { ...w, seen: [...w.seen, ...open] } : w;
}

/** The player opened a place (S7's "New" badge clears). */
export const markVisited = (w: WorldState, id: PlaceId): WorldState => (w.visited?.includes(id) ? w : { ...w, visited: [...(w.visited ?? []), id] });

/** S7's rule: a welcome is due after this long away, once per return. */
export const WELCOME_AFTER_MS = 60 * 60 * 1000;
const presenceOf = (w: WorldState) => w.presence ?? { left: null, welcomed: null };
/** The game went away at `now` (hidden or closed). */
export const markLeft = (w: WorldState, now: number): WorldState => ({ ...w, presence: { ...presenceOf(w), left: now } });
/** This return was welcomed (the card showed): not again until the game next goes away. */
export const markWelcomed = (w: WorldState): WorldState => { const p = presenceOf(w); return p.left === null ? w : { ...w, presence: { ...p, welcomed: p.left } }; };
/** How long the player was away, when a welcome is due; null otherwise (never left, under an hour, or already welcomed). */
export function welcomeDue(w: WorldState, now: number): number | null {
  const p = presenceOf(w);
  if (p.left === null || p.welcomed === p.left) return null;
  const away = now - p.left;
  return away >= WELCOME_AFTER_MS ? away : null;
}

export const serializeWorld = (w: WorldState): string => JSON.stringify(w);
export function readWorld(text: string | null | undefined): { state: WorldState | null; failure?: 'empty' | 'corrupt' | 'version' | 'shape' } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!o || typeof o !== 'object') return { state: null, failure: 'corrupt' };
  const x = o as Record<string, unknown>;
  if (x.v !== 1) return { state: null, failure: 'version' };
  if (!Array.isArray(x.seen) || !x.seen.every(s => typeof s === 'string')) return { state: null, failure: 'shape' };
  if (x.visited !== undefined && !Array.isArray(x.visited)) return { state: null, failure: 'shape' };
  const stamp = (v: unknown) => v === null || (typeof v === 'number' && Number.isFinite(v));
  const pr = x.presence as Record<string, unknown> | undefined;
  if (pr !== undefined && (!pr || typeof pr !== 'object' || Array.isArray(pr) || !stamp(pr.left) || !stamp(pr.welcomed))) return { state: null, failure: 'shape' };
  const places = PLACES.map(p => p.id) as string[];
  const visited = Array.isArray(x.visited) ? [...new Set(x.visited.filter((v): v is PlaceId => typeof v === 'string' && places.includes(v)))] : undefined;
  return { state: { v: 1, seen: x.seen as string[], ...(visited ? { visited } : {}), ...(pr ? { presence: { left: pr.left as number | null, welcomed: pr.welcomed as number | null } } : {}) } };
}

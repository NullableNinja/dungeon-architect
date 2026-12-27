/**
 * Which music each place asks for (doc 77; v1.0 E7). Screens name a **route**, never a state, so the music can be
 * re-pointed here without touching them. Pure and tiny: one line per screen.
 */
import type { RaidState } from '../../engine/raid';
import type { Room } from '../rooms';
import type { MusicState } from './types';

/** A route's state, its resting intensity, and (feature routes inside a room) a priority a little above the room's. */
export interface RouteMusic { state: MusicState; intensity?: number; priority?: number }

export const MUSIC_ROUTES = {
  // The rooms (V04App's base claim). Doc 76 MU-01: Town, HQ and Crew share the theme and keep its playhead.
  town: { state: 'town' }, hq: { state: 'town' }, crew: { state: 'town' },
  dungeons: { state: 'dungeons' }, hire: { state: 'dungeons' }, gear: { state: 'dungeons' }, company: { state: 'dungeons' },
  // v1.0 features (doc 78). Priorities: 0.5 outranks the room it sits in; menus are 2, events 3, raids 4, the boss 5.
  'town.street': { state: 'town', intensity: 0.5, priority: 0.5 }, // S7: the Town street walk (a brushed step joins)
  'endless.builder': { state: 'dungeons', intensity: 0.2, priority: 0.5 }, // E2: the builder (= Remodel)
  'endless.run': { state: 'endless' }, // E2: a run; pass endlessMusic(floor) for its intensity
  'endless.boss': { state: 'boss', intensity: 0.9 }, // E2: the Nemesis and raider floors
  events: { state: 'event' }, // E3: event screens
  'events.minigame': { state: 'event', intensity: 0.6 }, // E3: The Shredder, The Party Floor…
  bestiary: { state: 'bestiary', priority: 1 }, // E4
  store: { state: 'menu' }, // E5
  menu: { state: 'menu' }, // Settings, Handbook, Everything A–Z, help (S6)
} as const satisfies Record<string, RouteMusic>;
export type MusicRoute = keyof typeof MUSIC_ROUTES;

/** The room's music (V04App's base claim). */
export const ROOM_MUSIC: Readonly<Record<Room, MusicState>> = {
  town: MUSIC_ROUTES.town.state, hq: MUSIC_ROUTES.hq.state, crew: MUSIC_ROUTES.crew.state, dungeons: MUSIC_ROUTES.dungeons.state,
  hire: MUSIC_ROUTES.hire.state, gear: MUSIC_ROUTES.gear.state, company: MUSIC_ROUTES.company.state,
  branches: MUSIC_ROUTES.company.state, // S5: Branch Offices (a room since 2026-12-26) plays the Company music
  tavern: MUSIC_ROUTES.hire.state, // S5: the Tavern building (adventurers) keeps the old Tavern room's music
  competitor: MUSIC_ROUTES.company.state, // S5: Competitor Analysis's room; the Site Visit screen plays its own
  notices: MUSIC_ROUTES.town.state, // S6: the Notice Board is a Town building
};

/**
 * A raid's music. Doc 76 MU-03: the boss state is the final boss (the Dungeon Heart); the mini and mid bosses push the
 * raid state to 0.85 and 0.95. Otherwise the raid climbs from 0.3 toward 0.9 as the alarm turns pass (`gates`: the turns
 * the mini, mid and final bosses ring), plus a lift at a fork and in a room battle (doc 76 L2).
 */
export function raidMusic(r: Pick<RaidState, 'stage' | 'context' | 'gatesDone' | 'turn'> & { fork?: unknown }, gates?: readonly number[]): { state: MusicState; intensity: number } {
  if (r.stage === 'battle' && r.context?.kind === 'boss') return r.context.gate === 'final' ? { state: 'boss', intensity: 1 } : { state: 'raid', intensity: r.context.gate === 'mid' ? 0.95 : 0.85 };
  const done = Math.max(0, Math.min(3, r.gatesDone));
  let toward = 0;
  if (gates && done < 3) {
    const prev = done === 0 ? 0 : gates[done - 1] ?? 0, next = gates[done] ?? prev + 1;
    toward = next > prev ? Math.max(0, Math.min(1, (r.turn - prev) / (next - prev))) : 0;
  }
  let i = 0.3 + 0.18 * (done + toward);
  if (r.stage === 'fork' || r.fork) i += 0.2;
  if (r.stage === 'battle') i += 0.1;
  return { state: 'raid', intensity: Math.round(Math.min(1, i) * 20) / 20 }; // steps of 0.05: no change on every render
}

/** An Endless floor: the boss state on Nemesis and raider floors, else the run, hotter with depth (0.35 → 0.9). */
export function endlessMusic(floor: number, special: 'nemesis' | 'raider' | null = null): { route: MusicRoute; intensity: number } {
  if (special) return { route: 'endless.boss', intensity: special === 'nemesis' ? 1 : 0.9 };
  const f = Math.max(1, Number.isFinite(floor) ? floor : 1);
  return { route: 'endless.run', intensity: Math.round(Math.min(0.9, 0.35 + 0.02 * (f - 1)) * 20) / 20 };
}

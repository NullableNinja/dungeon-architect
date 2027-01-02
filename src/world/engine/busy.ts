/**
 * docs/103 L-18 (the lead, 2 January): one place per hero. A hero on an Expedition trip can't go with a Guild party, and
 * a hero on a Guild sortie can't set out on a trip. `busyOf` reads the saves (never throws) and says who is where, in
 * S2's PartyFormation shape (`what`, `backInMin`) plus the game time of the planned return.
 * - The Guild's four are busy from dispatch until the party is home: the planned return (`expectedBack`, L-15) is shown;
 *   once the projected return has passed (with a combat port), the party is home and nobody is busy.
 * - The Expedition's traveler is busy until the trip's report. A trip is turn-based: it has no return time.
 */
import { expectedBack, projectReturn } from '../../guild/engine/guild';
import { GUILD_KEY, readGuild } from '../../guild/engine/save';
import type { GuildCombatPort, GuildState } from '../../guild/engine/types';
import { TRIP_KEY, readTrip } from '../../expedition/engine/save';

export interface Busy { where: 'guild' | 'expedition'; what: string; backAt?: number; backInMin?: number }
interface Reader { getItem(k: string): string | null }
const safe = <T>(f: () => T): T | null => { try { return f() ?? null; } catch { return null; } };

export function busyOf(kv: Reader, now: number, opts: { guildPort?: GuildCombatPort } = {}): Record<string, Busy> {
  const out: Record<string, Busy> = {};
  const trip = safe(() => readTrip(kv.getItem(TRIP_KEY)).state);
  if (trip && trip.phase.t !== 'report') out[trip.traveler.id] = { where: 'expedition', what: 'On an Expedition' };
  const g = safe(() => readGuild(kv.getItem(GUILD_KEY)).state);
  if (g?.sortie) {
    const home = opts.guildPort ? safe(() => projectReturn(g, opts.guildPort!)) : null;
    if (home === null || now < home) {
      const back = safe(() => expectedBack(g));
      for (const m of g.sortie.snapshot) out[m.id] = { where: 'guild', what: 'On a Guild sortie', ...(back !== null ? { backAt: back, backInMin: Math.max(1, Math.ceil((back - now) / 60_000)) } : {}) };
    }
  }
  return out;
}

/** Why the Guild can't send this party now (a member is on an Expedition), or null. */
export function guildDispatchBlock(g: GuildState, busy: Record<string, Busy>): string | null {
  return g.party.some(id => busy[id]?.where === 'expedition') ? 'A party member is on an Expedition. Choose someone else or wait for the trip to end.' : null;
}
/** Why this hero can't set out on a trip now (on a Guild sortie), or null. */
export function tripStartBlock(busy: Record<string, Busy>, heroId: string): string | null {
  const b = busy[heroId];
  if (b?.where !== 'guild') return null;
  return b.backInMin !== undefined ? `On a Guild sortie · back in ${b.backInMin} min.` : 'On a Guild sortie.';
}

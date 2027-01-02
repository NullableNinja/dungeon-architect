/**
 * K1, M5: the one roster every mode plays from and banks into (H1's engine on da:roster:1). One Gold wallet (L-05), one
 * level curve (L-06). Each mode reads the roster at prep and banks its finished report through H1's `settleAll`, once per
 * run (idempotent by the run's id), then saves. The first mode to need the roster makes it (a fixed seed, so every mode
 * and the Blacksmith see the same starting heroes and monsters); a roster that can't be read is left for the Blacksmith
 * to report, and a new one plays meanwhile.
 */
import { loadRoster, saveRoster, settleAll } from '../../roster/shell';
import { deposit } from '../../roster/engine/roster';
import { PROFILE_KEY, readProfile } from '../engine/save';
import { EXPEDITION_PROFILE_KEY, readExpeditionProfile } from '../../expedition/engine/save';
import { GUILD_KEY, readGuild } from '../../guild/engine/save';
import type { RosterState } from '../../roster/engine/types';
import type { ShiftState } from '../engine/types';
import type { TripState } from '../../expedition/engine/types';
import type { GuildState } from '../../guild/engine/types';
import type { KV } from './store';

/** The starting roster's seed (its hiring board draws from it). */
export const ROSTER_SEED = 'town';

/** Gold each mode banked in its own save before the one wallet, carried in once when the roster is first made. */
function carryOver(kv: KV, r: RosterState): RosterState {
  const safe = <T>(f: () => T): T | null => { try { return f(); } catch { return null; } };
  const had = (k: string) => safe(() => kv.getItem(k));
  const shift = had(PROFILE_KEY) ? safe(() => readProfile(had(PROFILE_KEY))) : null;
  const trip = had(EXPEDITION_PROFILE_KEY) ? safe(() => readExpeditionProfile(had(EXPEDITION_PROFILE_KEY))) : null;
  const guild = safe(() => readGuild(had(GUILD_KEY)).state);
  let out = r;
  if (shift?.gold) out = deposit(out, { source: 'defense', id: 'carry-over', gold: shift.gold });
  if (trip?.gold) out = deposit(out, { source: 'expedition', id: 'carry-over', gold: trip.gold });
  if (guild?.gold) out = deposit(out, { source: 'guild', id: 'carry-over', gold: guild.gold });
  return out;
}

/** The shared roster: the saved one, or a new one (saved when there was none, so every mode sees the same units). */
export function sharedRoster(kv: KV): { state: RosterState; failure?: string } {
  const out = loadRoster(kv, ROSTER_SEED);
  if (out.failure === 'empty') { const r = carryOver(kv, out.state); try { saveRoster(kv, r); } catch { /* storage full or blocked */ } return { state: r }; }
  return out;
}

/** Bank finished reports into the wallet (each once), save when anything changed; returns the roster to show. */
export function bankRoster(kv: KV, from: { shift?: ShiftState | null; trip?: TripState | null; guild?: GuildState | null }): RosterState {
  const before = sharedRoster(kv).state, after = settleAll(before, from);
  if (after !== before) { try { saveRoster(kv, after); } catch { /* storage full or blocked: banked again next time (idempotent) */ } }
  return after;
}

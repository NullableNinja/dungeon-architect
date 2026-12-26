/**
 * E2 · the crew lock as the main game reads it (doc 71 §3.5): "Monsters posted here work only here."
 *
 * A leaf module (types and the feature switch only), so `dungeon.ts` and `staffing.ts` can ask it without an import
 * cycle. A monster is **held** by the Endless Dungeon while it is posted there, in its break room (`spare`), or on
 * notice (it stays posted until the notice ends: `lock.ts settleNotices`). With the switch off nothing is held.
 */
import { featureOn } from '../features';

/** What the lock reads of a company (the `endless` slice's posts). Functions take any object so a company without the slice's type fits. */
export interface HeldShape { endless?: { dungeon: { rooms: Record<string, string[]>; bosses: Record<'mini' | 'mid' | 'final', string[]> }; spare?: string[] } }

const BOSS_GATES = ['mini', 'mid', 'final'] as const;
/** Every uid the Endless Dungeon holds (posted, break room), in post order: rooms by slot, then mini, mid, final. */
export function heldUids(c: object): string[] {
  const e = (c as HeldShape).endless;
  if (!e) return [];
  const d = e.dungeon;
  const rooms = Object.keys(d.rooms).map(Number).sort((a, b) => a - b).flatMap(k => d.rooms[String(k)] ?? []);
  return [...rooms, ...BOSS_GATES.flatMap(g => d.bosses[g] ?? []), ...(e.spare ?? [])];
}
const cache = new WeakMap<object, Set<string>>();
/** Whether the Endless Dungeon holds this monster, so no main-dungeon post may take it. */
export function endlessHolds(c: object, uid: string): boolean {
  const e = (c as HeldShape).endless;
  if (!featureOn('endless') || !e) return false;
  let set = cache.get(e);
  if (!set) { set = new Set(heldUids(c)); cache.set(e, set); }
  return set.has(uid);
}
export const ENDLESS_HOLD_LINE = 'Posted in the Endless Dungeon. Monsters posted there work only there; moving one out takes an 8-hour notice.';

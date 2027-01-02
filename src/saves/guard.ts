/**
 * The lead's ruling (2 January): a save from a newer build of the game is never overwritten. The eight engine keys and
 * the version this build writes; `isNewerSave` tells a newer one apart (a JSON object whose numeric `v` is above it);
 * `guardedKV` wraps the game's store so no write or removal touches a key that holds one; `newerSaves` lists them, so
 * the mode opens read-only with NEWER_SAVE_MESSAGE. Junk, an empty key and older or equal versions write normally (the
 * readers already refuse what they can't read, and a fresh start may replace it).
 */
import { PROFILE_KEY, SHIFT_KEY, SHIFT_VERSION } from '../shift/engine/save';
import { EXPEDITION_PROFILE_KEY, TRIP_KEY } from '../expedition/engine/save';
import { GUILD_KEY } from '../guild/engine/save';
import { ENTERPRISE_KEY, ENTERPRISE_VERSION } from '../enterprise/engine/save';
import { ROSTER_KEY } from '../roster/engine/save';

/** The world's own key (src/world/engine/world.ts WORLD_KEY; not imported, because the world reads this guard). */
const WORLD_KEY = 'da:world:1';

export const SAVE_VERSIONS: Record<string, number> = {
  [SHIFT_KEY]: SHIFT_VERSION, [PROFILE_KEY]: 1, [TRIP_KEY]: 1, [EXPEDITION_PROFILE_KEY]: 1,
  [GUILD_KEY]: 1, [ENTERPRISE_KEY]: ENTERPRISE_VERSION, [ROSTER_KEY]: 1, [WORLD_KEY]: 1,
};
export const NEWER_SAVE_MESSAGE = 'This save is from a newer version of the game. Update to keep playing.';

/** Whether `text` (what a key holds) is a save from a newer build than this one. Never throws. */
export function isNewerSave(key: string, text: string | null | undefined): boolean {
  const mine = SAVE_VERSIONS[key];
  if (mine === undefined || !text) return false;
  try { const o: unknown = JSON.parse(text); return !!o && typeof o === 'object' && !Array.isArray(o) && typeof (o as { v?: unknown }).v === 'number' && (o as { v: number }).v > mine; } catch { return false; }
}

interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
/** The engine keys that hold a newer build's save (the modes that open read-only). */
export const newerSaves = (kv: Pick<KV, 'getItem'>): string[] => Object.keys(SAVE_VERSIONS).filter(k => { try { return isNewerSave(k, kv.getItem(k)); } catch { return false; } });
/** The store, with every write and removal to a key holding a newer build's save skipped. */
export function guardedKV<T extends KV>(kv: T): KV {
  const held = (k: string) => { try { return isNewerSave(k, kv.getItem(k)); } catch { return false; } };
  return {
    getItem: k => kv.getItem(k),
    setItem: (k, v) => { if (!held(k)) kv.setItem(k, v); },
    removeItem: k => { if (!held(k)) kv.removeItem(k); },
  };
}

/**
 * K1, M3 Enterprise shell (the lead, docs/103 M3): the pure half, over H1's engine (src/enterprise/engine). The engine
 * settles wall-clock time itself (one rule online and away, capped at 8 h, rewind-safe); the shell decides when to
 * settle, what the player did, and when the save is written.
 * - Open: read the checked save (a save that can't be read gives a fresh company and a note), settle to now, and say
 *   "welcome back" when more than a minute went by since the last save.
 * - The clock ticks (the shell settles every tick); actions settle first, then apply (the engine does both).
 * - Save: after every action, every few seconds while open, and when the page hides.
 * Everything here is Revenue: no Gold, no other mode's save.
 */
import { buy, hire, newEnterprise, restart, settle, tap } from '../../../enterprise/engine/enterprise';
import { ENTERPRISE_KEY, readEnterprise, serializeEnterprise } from '../../../enterprise/engine/save';
import type { Act, Enterprise } from '../../../enterprise/engine/types';
import { awayFromEngine, type AwayView } from '../../../enterprise/ui';
import type { KV } from '../store';

/** Away longer than this (seconds) and the player is welcomed back with what the businesses earned. */
export const WELCOME_AFTER_S = 60;
/** The clock's tick (ms) and how often a ticking company is saved (ms). */
export const TICK_MS = 250, SAVE_EVERY_MS = 2000;

export type EnterpriseAction = { t: 'tap'; id: string } | { t: 'buy'; id: string; count: number | 'max' } | { t: 'hire'; id: string } | { t: 'restart' };

/** Open the company at `now`: the saved one settled to now (with S5's Welcome-back view when away long enough), or a
 *  new one; `failed` when a save was there but can't be read. */
export function openEnterprise(kv: KV, now: number): { state: Enterprise; welcome: AwayView | null; failed?: true } {
  const r = readEnterprise(kv.getItem(ENTERPRISE_KEY));
  if (!r.state) return { state: newEnterprise(now), welcome: null, ...(r.failure && r.failure !== 'empty' ? { failed: true as const } : {}) };
  return resumeEnterprise(r.state, now);
}
/** Settle to `now` and, away more than a minute, the Welcome-back view (S5's awayFromEngine: who earned what). */
export function resumeEnterprise(s: Enterprise, now: number): { state: Enterprise; welcome: AwayView | null } {
  const r = awayFromEngine(s, now);
  return { state: r.state, welcome: r.view.awaySeconds > WELCOME_AFTER_S ? r.view : null };
}
/** The clock: settle to now (the same state when no time passed). */
export const tick = (s: Enterprise, now: number): Enterprise => settle(s, now).state;

/** Apply a player action at `now` through the engine (it settles first); a refusal keeps the state and says why. */
export function applyEnterprise(s: Enterprise, a: EnterpriseAction, now: number): Act {
  switch (a.t) {
    case 'tap': return tap(s, a.id, now);
    case 'buy': return buy(s, a.id, a.count, now);
    case 'hire': return hire(s, a.id, now);
    case 'restart': return restart(s, now);
  }
}

export const saveEnterprise = (kv: KV, s: Enterprise): void => kv.setItem(ENTERPRISE_KEY, serializeEnterprise(s));
export const clearEnterprise = (kv: KV): void => kv.removeItem(ENTERPRISE_KEY);
/** The picker's line: the saved company without settling (reading only). */
export const peekEnterprise = (kv: KV): Enterprise | null => readEnterprise(kv.getItem(ENTERPRISE_KEY)).state;

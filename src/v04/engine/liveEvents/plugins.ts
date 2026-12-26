/**
 * Live events · plug-in points for the sibling streams (E3b rotation in events/**, E3c seasons in season/**), so their
 * modules hook into the core without the core importing their files. Each registers once at module load (its index).
 *
 * - Sub-slices: `liveEvents.<key>` (E3c `season`, E3b `games`). The repair keeps a registered key through its own repair;
 *   an unregistered key that holds an object is kept as it is (so a save never loses it, whatever loaded first).
 * - Tick hooks run after the core tick on every action (season rollover, Casual Friday notes).
 * - Claim hooks run when the player claims track steps (E3c Merit).
 * - Casual checks say whether Casual Friday is on (E3b), halving ×5 to 2 Red Tape.
 */
import type { CompanyState } from '../company';
import type { LocalClock } from './calendar';

export const SUB_SLICES = ['season', 'games'] as const;
export type SubSliceKey = typeof SUB_SLICES[number];
const repairs = new Map<string, (raw: unknown) => unknown>();
export function registerSubSlice(key: SubSliceKey, repair: (raw: unknown) => unknown): void { repairs.set(key, repair); }
/** The repaired sub-slices of a raw slice (absent stays absent). */
export function repairSubSlices(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of SUB_SLICES) {
    const v = raw[key];
    if (v === undefined || v === null) continue;
    const fix = repairs.get(key);
    const fixed = fix ? fix(v) : (typeof v === 'object' && !Array.isArray(v) ? v : undefined);
    if (fixed !== undefined && fixed !== null) out[key] = fixed;
  }
  return out;
}

export type TickHook = (c: CompanyState, day: number, clock: LocalClock, nowMs: number) => CompanyState;
export type ClaimHook = (c: CompanyState, day: number, steps: number, nowMs: number) => CompanyState;
export type CasualCheck = (c: CompanyState, clock: LocalClock) => boolean;
/** Q1-021: hide every event surface (and pause the tick) while this says so (E6's walkthrough: `introActive`). */
export type HiddenCheck = (c: CompanyState) => boolean;
const ticks: TickHook[] = [], claims: ClaimHook[] = [], casuals: CasualCheck[] = [], hiddens: HiddenCheck[] = [];
export const registerTickHook = (f: TickHook) => { if (!ticks.includes(f)) ticks.push(f); };
export const registerClaimHook = (f: ClaimHook) => { if (!claims.includes(f)) claims.push(f); };
export const registerCasualCheck = (f: CasualCheck) => { if (!casuals.includes(f)) casuals.push(f); };
export const registerHiddenCheck = (f: HiddenCheck) => { if (!hiddens.includes(f)) hiddens.push(f); };
/** Whether events are hidden right now (the walkthrough runs). A throwing check counts as not hidden. */
export const eventsHidden = (c: CompanyState): boolean => hiddens.some(f => { try { return f(c); } catch { return false; } });
/** Each hook is fail-safe: one that throws leaves the state as it was. */
const safe = <A extends unknown[]>(c: CompanyState, fs: ((c: CompanyState, ...a: A) => CompanyState)[], ...a: A): CompanyState =>
  fs.reduce((x, f) => { try { return f(x, ...a); } catch { return x; } }, c);
export const runTickHooks = (c: CompanyState, day: number, clock: LocalClock, nowMs: number) => safe(c, ticks, day, clock, nowMs);
export const runClaimHooks = (c: CompanyState, day: number, steps: number, nowMs: number) => (steps > 0 ? safe(c, claims, day, steps, nowMs) : c);
export const casualOn = (c: CompanyState, clock: LocalClock): boolean => casuals.some(f => { try { return f(c, clock); } catch { return false; } });
/** Tests: forget every registration. */
export function resetPlugins(): void { repairs.clear(); ticks.length = 0; claims.length = 0; casuals.length = 0; hiddens.length = 0; }

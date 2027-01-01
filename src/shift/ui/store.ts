/**
 * K1, M1 shell (docs/99): the store's pure half. The engine (src/shift/engine, the lead's) is pure; this decides what
 * happens next and how long the presentation takes, and owns the two saves. React lives in App.tsx.
 *
 * Who advances each phase (no GO, nothing opens on its own):
 * - ready: the player's Roll, or Auto;
 * - landed: the game, once the hop path has played (resolving a landing is not a choice);
 * - battle: the game, once the fight has played;
 * - fork, offer: the player, always (Auto pauses here);
 * - report: the player (Auto pauses; the shift is banked once on arrival).
 * Speed changes only the waits, never the sequence, so a shift is the same at 1× and 2×.
 */
import { choose, fight, newShift, pick, resolve, roll } from '../engine/shift';
import { PROFILE_KEY, readProfile, readShift, serialize, settle, SHIFT_KEY, type ResumeFailure, type ShiftProfile } from '../engine/save';
import type { CombatPort, CrewMember, ShiftState } from '../engine/types';
import { crewMaxHp } from '../combat'; // H1: one HP scale

export type Speed = 1 | 2 | 4; // S5: the stage plays 1×, 2× and 4× and the shell keeps the speed it picks (the lead, Q3 M1)
/** A player action, or the game's own step. */
export type Action = { t: 'roll' } | { t: 'choose'; branch: number } | { t: 'pick'; option: number } | { t: 'resolve' } | { t: 'fight' };

/** Apply one action through the engine (an action that does not fit the phase returns the same state). */
export function apply(s: ShiftState, a: Action, combat: CombatPort): ShiftState {
  switch (a.t) {
    case 'roll': return roll(s);
    case 'choose': return choose(s, a.branch);
    case 'pick': return pick(s, a.option);
    case 'resolve': return resolve(s, { maxHpOf: crewMaxHp }); // H1: one HP scale (production HP) for camp recruits
    case 'fight': return fight(s, combat);
  }
}

/** The step the game takes by itself now (after its wait), or null when it waits for the player. */
export function gameStep(s: ShiftState, auto: boolean): Action | null {
  switch (s.phase.t) {
    case 'landed': return { t: 'resolve' };
    case 'battle': return { t: 'fight' };
    case 'ready': return auto ? { t: 'roll' } : null;
    default: return null; // fork, offer, report: the player's
  }
}

/** Presentation timing (ms at 1×): a hop per step, a raid skirmish, an invasion, a beat before Auto rolls. */
export const TIMING = { hop: 260, raid: 1400, invasion: 2600, autoRoll: 700 } as const;
/** How long the game waits before its own step. */
export function waitMs(s: ShiftState, speed: Speed): number {
  const p = s.phase;
  const ms = p.t === 'landed' ? Math.max(1, p.path.length) * TIMING.hop
    : p.t === 'battle' ? (p.kind === 'invasion' ? TIMING.invasion : TIMING.raid)
      : TIMING.autoRoll;
  return Math.round(ms / speed);
}

/** Storage the store reads and writes (window.localStorage in the app; a Map in tests). */
export interface KV { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

/** The saved shift to resume, exactly as it was (or null). */
export const loadShift = (kv: KV): ShiftState | null => readShift(kv.getItem(SHIFT_KEY)).state;
/**
 * The shift to resume, read through the engine's checks (H1's `readShift`: never throws). `failure` is set when a save
 * was there but can't be resumed (corrupt, a newer version, a board that is gone, a bad shape): the shell opens prep
 * with a one-line note and clears it (`clearShift`). Reading has no side effect, so it is safe in a state initializer.
 */
export function resumeShift(kv: KV): { state: ShiftState | null; failure?: Exclude<ResumeFailure, 'empty'> } {
  const r = readShift(kv.getItem(SHIFT_KEY));
  return r.state || !r.failure || r.failure === 'empty' ? { state: r.state } : { state: null, failure: r.failure };
}
/** Save after every transition. */
export const saveShift = (kv: KV, s: ShiftState): void => kv.setItem(SHIFT_KEY, serialize(s));
export const clearShift = (kv: KV): void => kv.removeItem(SHIFT_KEY);
/** The banked profile, checked (H1's `readProfile`: bad XP entries dropped, a new profile for anything unreadable). */
export const loadProfile = (kv: KV): ShiftProfile => readProfile(kv.getItem(PROFILE_KEY));
export const saveProfile = (kv: KV, p: ShiftProfile): void => kv.setItem(PROFILE_KEY, JSON.stringify(p));
/** Bank a finished shift once (settle is idempotent by shift id); returns the profile to show. */
export function bank(kv: KV, s: ShiftState): ShiftProfile {
  const before = loadProfile(kv); const after = settle(before, s);
  if (after !== before) saveProfile(kv, after);
  return after;
}

/** A fresh shift for the chosen crew (commander first), at a threat prep picked (H1 L-01; clamp it with `withThreat`). */
export function startShift(crew: Omit<CrewMember, 'hp' | 'energy'>[], seed: string, threat = 0): ShiftState {
  return newShift({ boardId: 'hollows', crew, seed, shiftId: `shift-${seed}`, threat });
}

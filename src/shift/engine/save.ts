import type { ShiftState } from './types';

/** Isolated save key (never the live game's keys). */
export const SHIFT_KEY = 'da:shift:1';
export const PROFILE_KEY = 'da:shift:profile:1';

/** Persistent progress across shifts (M1 scope): banked gold/ore and per-monster XP; settledShifts makes banking idempotent. */
export interface ShiftProfile { v: 1; gold: number; ore: number; xp: Record<string, number>; settled: string[]; clears: number }
export const newProfile = (): ShiftProfile => ({ v: 1, gold: 0, ore: 0, xp: {}, settled: [], clears: 0 });

export function serialize(s: ShiftState): string { return JSON.stringify(s); }
export function deserialize(text: string | null): ShiftState | null {
  if (!text) return null; try { const s = JSON.parse(text); return s && s.v === 1 && s.phase ? s as ShiftState : null; } catch { return null; }
}

/** Bank a finished shift's earnings once (earned rewards are kept after defeat; only a win counts as a clear). */
export function settle(p: ShiftProfile, s: ShiftState): ShiftProfile {
  if (s.phase.t !== 'report' || p.settled.includes(s.shiftId)) return p;
  const xp = { ...p.xp }; for (const [k, v] of Object.entries(s.earned.xp)) xp[k] = (xp[k] ?? 0) + v;
  return { ...p, gold: p.gold + s.earned.gold, ore: p.ore + s.earned.ore, xp, settled: [...p.settled, s.shiftId].slice(-200), clears: p.clears + (s.phase.won ? 1 : 0) };
}

/** Monster level from banked XP (examples; tunable). Level n needs 10·n(n−1)/2 XP. */
export function levelFromXp(xp: number): number { let l = 1; while (10 * (l * (l + 1)) / 2 <= xp) l++; return l; }

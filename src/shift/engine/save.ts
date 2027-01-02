import { BOARDS, nodeMap } from './boards';
import { MUTATION_RULES } from './mutations';
import { CREW_KINDS, RAIDERS } from './shift';
import type { BoardDef, ShiftState, TileType } from './types';

/** Isolated save key (never the live game's keys). */
export const SHIFT_KEY = 'da:shift:1';
export const PROFILE_KEY = 'da:shift:profile:1';

/** Persistent progress across shifts (M1 scope): banked gold/ore and per-monster XP; settledShifts makes banking idempotent. */
export interface ShiftProfile { v: 1; gold: number; ore: number; xp: Record<string, number>; settled: string[]; clears: number;
  /** L-01 (docs/103): the highest threat reached (a clear at threat t reaches t+1; a loss never lowers it). */
  threat: number }
export const newProfile = (): ShiftProfile => ({ v: 1, gold: 0, ore: 0, xp: {}, settled: [], clears: 0, threat: 0 });

export function serialize(s: ShiftState): string { return JSON.stringify(s); }

// ---------------------------------------------------------------- reading a save back (H1: M1 robustness)
/** Why a save could not be resumed (the shell shows prep with a one-line note). */
export type ResumeFailure = 'empty' | 'corrupt' | 'version' | 'board' | 'shape';
/** The current save version, and how to bring an older one up to it (none yet: v1 is the first). */
export const SHIFT_VERSION = 1;
export const SHIFT_MIGRATIONS: Record<number, (old: Record<string, unknown>) => Record<string, unknown>> = {};

const TILES: readonly TileType[] = ['gate', 'path', 'treasure', 'raid', 'sanctuary', 'mutation', 'camp', 'trap'];
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
/** M8 audit: counts are bounded, so a corrupt huge number can't stall or overflow the engine. */
const int = (x: unknown, min = 0, max = 1e9): x is number => num(x) && Number.isInteger(x) && x >= min && x <= max;
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const strs = (x: unknown): x is string[] => Array.isArray(x) && x.every(str);

/**
 * A save read back, checked against the engine's rules: the version (migrated when older, refused when newer), the
 * board (it must still exist, and every node the save names must be on it), and the whole shape. Never throws: on any
 * doubt it returns `state: null` and the reason, so a broken save can't crash the app.
 */
export function readShift(text: string | null | undefined): { state: ShiftState | null; failure?: ResumeFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(raw)) return { state: null, failure: 'corrupt' };
  let o: Record<string, unknown> = raw;
  if (!int(o.v, 0)) return { state: null, failure: 'version' };
  try { while ((o.v as number) < SHIFT_VERSION) { const up = SHIFT_MIGRATIONS[o.v as number]; if (!up) return { state: null, failure: 'version' }; o = up(o); } } catch { return { state: null, failure: 'version' }; }
  if (o.v !== SHIFT_VERSION) return { state: null, failure: 'version' };
  const b = typeof o.boardId === 'string' ? BOARDS[o.boardId] : undefined;
  if (!b) return { state: null, failure: 'board' };
  if (o.threat === undefined) o = { ...o, threat: 0 }; // saved before L-01
  try { return validShift(o, b) ? { state: o as unknown as ShiftState } : { state: null, failure: 'shape' }; } catch { return { state: null, failure: 'shape' }; }
}
/** The shift state a save holds, or null (see `readShift` for why). */
export function deserialize(text: string | null): ShiftState | null { return readShift(text).state; }

const MAX_LEVEL = 999, MAX_TRAPS = 99, MAX_THREAT = 99;
/** The raiders and invaders a battle can hold: the raid pool and every board's invasions. */
const ENEMY_KINDS = new Set([...RAIDERS, ...Object.values(BOARDS).flatMap(b => b.invasions.flatMap(i => i.enemies.map(e => e.kind)))]);
function validShift(o: Record<string, unknown>, b: BoardDef): boolean {
  const nodes = nodeMap(b), node = (x: unknown) => str(x) && nodes.has(x);
  if (!str(o.shiftId) || !num(o.rng) || !node(o.at) || !int(o.lap) || (o.lap as number) > b.laps || !int(o.rolls) || !int(o.seq) || !int(o.trapCharges, 0, MAX_TRAPS) || !int(o.threat, 0, MAX_THREAT)) return false;
  if (!Array.isArray(o.crew) || o.crew.length === 0 || !o.crew.every(c => isObj(c) && str(c.id) && str(c.kind) && CREW_KINDS.includes(c.kind) && int(c.level, 1, MAX_LEVEL) && num(c.maxHp) && c.maxHp > 0 && c.maxHp <= 1e9 && num(c.hp) && c.hp >= 0 && c.hp <= c.maxHp && num(c.energy) && c.energy >= 0 && c.energy <= 100)) return false;
  if (!strs(o.mutations) || !o.mutations.every(m => m in MUTATION_RULES) || !strs(o.log)) return false;
  if (!isObj(o.tiles) || !Object.entries(o.tiles).every(([k, t]) => nodes.has(k) && TILES.includes(t as TileType))) return false;
  const e = o.earned;
  if (!isObj(e) || !num(e.gold) || !num(e.ore) || !isObj(e.xp) || !Object.values(e.xp).every(num)) return false;
  const p = o.phase;
  if (!isObj(p)) return false;
  switch (p.t) {
    case 'ready': return true;
    case 'fork': return int(p.roll, 1) && int(p.stepsLeft, 1) && node(p.at) && Array.isArray(p.landings) && p.landings.length >= 2 && p.landings.every(node) && Array.isArray(p.pathA);
    case 'landed': return int(p.roll, 1) && node(p.at) && Array.isArray(p.path) && p.path.every(node);
    case 'offer': {
      const f = p.offer;
      if (!node(p.at) || !isObj(f) || !strs(f.options) || f.options.length === 0) return false;
      return f.kind === 'mutation' ? f.options.every(m => m in MUTATION_RULES) : f.kind === 'camp' && str(f.recruit) && f.options.every(x => x === 'recruit' || x === 'rest');
    }
    case 'battle': return node(p.at) && (p.kind === 'raid' || p.kind === 'invasion') && str(p.seed) && Array.isArray(p.enemies) && p.enemies.length > 0 && p.enemies.every(x => isObj(x) && str(x.kind) && ENEMY_KINDS.has(x.kind) && int(x.level, 1, MAX_LEVEL));
    case 'report': return typeof p.won === 'boolean';
    default: return false;
  }
}

/** The profile a save holds, or a new one (never throws): every number checked, unknown fields dropped. */
/** The profile a save holds, or null and why (a newer build's save says 'version': never replace it, src/saves/guard.ts). */
export function readProfileChecked(text: string | null | undefined): { state: ShiftProfile | null; failure?: 'empty' | 'corrupt' | 'version' | 'shape' } {
  if (!text) return { state: null, failure: 'empty' };
  let p: unknown;
  try { p = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(p)) return { state: null, failure: 'corrupt' };
  if (p.v !== 1) return { state: null, failure: 'version' };
  if (!num(p.gold) || !num(p.ore) || !isObj(p.xp) || !strs(p.settled) || !int(p.clears)) return { state: null, failure: 'shape' };
  return { state: readProfile(text) };
}
/** The profile a save holds, or a fresh one (older callers; a newer build's save also reads fresh here, so write through
 *  `guardedKV`, which never replaces it). */
export function readProfile(text: string | null | undefined): ShiftProfile {
  if (!text) return newProfile();
  try {
    const p: unknown = JSON.parse(text);
    if (!isObj(p) || p.v !== 1 || !num(p.gold) || !num(p.ore) || !isObj(p.xp) || !strs(p.settled) || !int(p.clears)) return newProfile();
    const xp = Object.fromEntries(Object.entries(p.xp).filter(([, v]) => num(v) && v >= 0)) as Record<string, number>;
    return { v: 1, gold: Math.max(0, p.gold), ore: Math.max(0, p.ore), xp, settled: p.settled.slice(-200), clears: p.clears, threat: int(p.threat) ? p.threat : 0 };
  } catch { return newProfile(); }
}

/** Bank a finished shift's earnings once (earned rewards are kept after defeat; only a win counts as a clear). */
export function settle(p: ShiftProfile, s: ShiftState): ShiftProfile {
  if (s.phase.t !== 'report' || p.settled.includes(s.shiftId)) return p;
  const xp = { ...p.xp }; for (const [k, v] of Object.entries(s.earned.xp)) xp[k] = (xp[k] ?? 0) + v;
  return { ...p, gold: p.gold + s.earned.gold, ore: p.ore + s.earned.ore, xp, settled: [...p.settled, s.shiftId].slice(-200), clears: p.clears + (s.phase.won ? 1 : 0),
    threat: s.phase.won ? Math.max(p.threat ?? 0, (s.threat ?? 0) + 1) : (p.threat ?? 0) };
}

/** Monster level from banked XP (examples; tunable). Level n needs 10·n(n−1)/2 XP. */
export function levelFromXp(xp: number): number { let l = 1; while (10 * (l * (l + 1)) / 2 <= xp) l++; return l; }

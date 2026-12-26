/**
 * Live events · the board hooks (doc 72 §3). Pure reads of the raid: the stickers come from their own RNG stream
 * `ev:<instance>:stickers:<raid>` (never the raid's), so every raid, replay and golden save is unchanged.
 * The Multiplier is chosen before the roll and reads only the six faces, never the die.
 */
import { createRng } from '../../../engine/rng';
import { walk } from '../board';
import type { CompanyState } from '../company';
import { dungeonOf, isRunBoard, layoutOf, type DungeonState } from '../dungeon';
import { pendingDie, type RaidState } from '../raid';
import { AUTO_SMART, HOOKS } from './config';
import { frontierDungeon } from './reward';
import type { AutoMultiplier, LiveEventsState, MultiplierChoice } from './state';

export interface Stickers { tiles: number[]; jackpot: number }

/** Whether the hooks run on this raid: Headquarters, not a replay, on the frontier dungeon. */
export function isFrontierRaid(c: CompanyState, r: RaidState | null = c.raid): boolean {
  if (!r || r.division || r.replay) return false;
  const f = frontierDungeon(c);
  return !!f && f.n === r.dungeon && !f.cleared;
}
/** The Jackpot: the Heart's door on run boards, otherwise the ring tile at N/2. */
export function jackpotTile(d: DungeonState): number {
  const layout = layoutOf(d);
  if (isRunBoard(d) && layout.end !== null) return layout.end;
  return Math.floor(layout.ring / 2);
}
/** round(N / 8) stickers on an N-tile board, never START or the Jackpot, seeded by the instance and the raid. */
export function stickersFor(d: DungeonState, instance: string, raidSeed: string): Stickers {
  const size = d.tiles.length, jackpot = jackpotTile(d);
  const want = Math.min(Math.max(0, size - 2), Math.round(size / HOOKS.tilesPerSticker));
  const rng = createRng(raidSeed, `ev:${instance}:stickers:${raidSeed}`);
  const tiles = new Set<number>();
  let guard = 0;
  while (tiles.size < want && guard++ < 1000) { const t = 1 + Math.floor(rng.nextFloat() * (size - 1)); if (t !== jackpot) tiles.add(t); }
  return { tiles: [...tiles].sort((a, b) => a - b), jackpot };
}
export function raidStickers(c: CompanyState, ev: LiveEventsState): Stickers | null {
  const r = c.raid;
  if (!r || !ev.instance || !isFrontierRaid(c, r)) return null;
  return stickersFor(dungeonOf(c, r.dungeon), ev.instance, r.seed);
}
/** BP a tile pays before streak, slips and the Multiplier. */
export function tileValue(s: Stickers, tile: number | null, drill = false): number {
  if (tile === null) return 0;
  if (tile === s.jackpot) return HOOKS.bpJackpot * (drill ? HOOKS.fireDrillJackpotMult : 1);
  return s.tiles.includes(tile) ? HOOKS.bpEventTile : 0;
}

/** One face of the next roll: where it lands (null at a fork: the best corridor is shown) and what it pays. */
export interface HotFace { face: number; landing: number | null; bp: number }
/** The six faces of the next roll, or null when no die moves the party (an alarm, a net, a skipped turn). */
export function hotFaces(c: CompanyState, s: Stickers, drill = false): HotFace[] | null {
  const r = c.raid;
  if (!r || r.stage !== 'roll' || pendingDie(c) === null) return null;
  const d = dungeonOf(c, r.dungeon), layout = layoutOf(d);
  return [1, 2, 3, 4, 5, 6].map(face => {
    const w = walk(layout, r.pos, face);
    if (!w.stop) { const landing = w.path.at(-1) ?? r.pos; return { face, landing, bp: tileValue(s, landing, drill) }; }
    const best = Math.max(0, ...w.stop.options.map(o => { const rest = walk(layout, w.stop!.at, w.stop!.steps, o); return rest.stop ? 0 : tileValue(s, rest.path.at(-1) ?? null, drill); }));
    return { face, landing: null, bp: best };
  });
}
export const hitCount = (faces: HotFace[] | null) => (faces ? faces.filter(f => f.bp > 0).length : 0);
/** Expected BP of the next roll (the streak and slips included, before the Multiplier). */
export function expectedBp(faces: HotFace[] | null, ev: Pick<LiveEventsState, 'streak' | 'slips'>): number {
  if (!faces) return 0;
  const bonus = HOOKS.streakBonus[Math.min(ev.streak, 2)] ?? 0;
  return faces.reduce((a, f) => a + (f.bp > 0 ? f.bp * (1 + bonus) + ev.slips * HOOKS.traySlipBp : 0), 0) / 6;
}
/** Red Tape a Multiplier costs (Casual Friday halves ×5 to 2: Phase 2 passes `casual`). */
export const multiplierCost = (m: MultiplierChoice, casual = false): number => (m === 1 ? 0 : m === 5 && casual ? 2 : HOOKS.multiplierCost[m]);
/** Auto's pick (§3.1): Smart ×5 at ≥ 15 expected BP, ×2 at ≥ 7; Always ×2; Off. Only with Red Tape for it. */
export function autoPick(mode: AutoMultiplier, expected: number, redTape: number, casual = false): MultiplierChoice {
  if (mode === 'off') return 1;
  if (mode === 'always2') return redTape >= multiplierCost(2) ? 2 : 1;
  if (expected >= AUTO_SMART.x5 && redTape >= multiplierCost(5, casual)) return 5;
  if (expected >= AUTO_SMART.x2 && redTape >= multiplierCost(2)) return 2;
  return 1;
}

/** Whether a tile one step past `tile` holds a sticker (the Pending Tray's "so close"). */
export function nearMiss(d: DungeonState, s: Stickers, tile: number): boolean {
  const next = layoutOf(d).links[tile] ?? [];
  return next.some(t => t === s.jackpot || s.tiles.includes(t));
}
/** What a landing pays: the streak and slips apply on a sticker; a miss resets the streak and may file a slip. */
export function payLanding(ev: LiveEventsState, value: number, mult: MultiplierChoice, slipped: boolean): { bp: number; streak: number; slips: number } {
  if (value > 0) {
    const bonus = HOOKS.streakBonus[Math.min(ev.streak, 2)] ?? 0;
    return { bp: (value * (1 + bonus) + ev.slips * HOOKS.traySlipBp) * mult, streak: ev.streak + 1, slips: 0 };
  }
  return { bp: 0, streak: 0, slips: slipped ? Math.min(HOOKS.trayMax, ev.slips + 1) : ev.slips };
}

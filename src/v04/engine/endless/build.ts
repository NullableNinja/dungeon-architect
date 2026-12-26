/**
 * E2 · the builder (doc 71 §3.3–3.4): open the Endless Dungeon, pick its board and layout, and edit its floor plan
 * with **the Remodel editor as it is** (`remodel.ts`, `franchise.ts`): draft, preview, confirm; fire code; tile
 * minimums and maximums; permits first, then gold; layout codes; the lobby rule; gold upgrades of rooms and traps.
 *
 * The Remodel engine edits `company.dungeons[n]`. Here it runs on a **shim**: the company with its dungeon list
 * replaced by the Endless floor plan alone (its `n` = the tier, so the permit allowance, desks and prices are a
 * D*k* dungeon's), no raid, and the extra permits (+1 per 25 best floors) as review-permit perks. Everything the edit
 * does to the rest of the company (gold, counters) is kept; the main dungeons, divisions and raid are never touched.
 *
 * Changing board or layout resets the floor plan to that board's standard kit: bought components refund their permits
 * and the usual share of their gold, room and trap levels go to the stockroom, and staff keep their boss rooms and
 * take the new rooms in order (anyone left over goes to the break room: still held, never released).
 */
import type { CompanyState } from '../company';
import { newDungeon, upgradeTile, tileUpgradeCost, type DungeonState } from '../dungeon';
import { ensureFranchise, refundOf, stockIn, exportLayout, layoutString, validateLayout } from '../franchise';
import { confirmRemodel, remodelPreview, type RemodelOp, type RemodelPreview } from '../remodel';
import type { PerkId } from '../stars';
import { roomSlots } from '../data05';
import { talentBonus } from '../talents';
import { BOARDS, FIRST_BOARD, boardDef, boardEarned, generatorDungeonFor, layoutDef, layoutOpen, type BoardDef, type BoardId, type LayoutId } from './catalogue';
import { bestFloorOf, bonusPermits, endlessDungeon, endlessOpen, endlessLockLine, everCleared, themeOfKit, tierOf, type EndlessState } from './state';
import { keepHeld, SHIFT_LOCK, shiftOn } from './lock';
import { newFarm } from './runState';
import { featureOn } from '../features';
import { activeDivision } from '../divisions';

const fail = (message: string): never => { throw new Error(message); };

/** A board's standard kit at a layout's size: the campaign generator's tile bag for that size, laid on the shape. */
export function standardBoard(seed: string, boardId: BoardId, layoutId: LayoutId, tier: number): DungeonState {
  const b = boardDef(boardId) ?? fail('Unknown board.');
  const l = layoutDef(layoutId) ?? fail('Unknown layout.');
  // The campaign never re-fits a ring or loop bag to the fire code, so draw again (deterministically) until it passes.
  let d = newDungeon(`${seed}:endless:${boardId}`, generatorDungeonFor(l.size), 0, b!.shape);
  for (let k = 1; k < 64 && validateLayout(d).length; k++) d = newDungeon(`${seed}:endless:${boardId}:${k}`, generatorDungeonFor(l.size), 0, b!.shape);
  // The Remodel record from the start: the standard plan is this kit (and the shim's Remodel gate reads it as used).
  return ensureFranchise({ ...d, n: Math.max(1, tier), theme: themeOfKit(b!.kit), lastClaim: 0 });
}
/** Boards earned now: kept ones plus any the campaign or the best floor has earned since. */
export function earnedBoards(c: CompanyState): BoardId[] {
  const by = { cleared: everCleared(c), bestFloor: bestFloorOf(c) };
  const kept = new Set(c.endless?.earned ?? []);
  return BOARDS.filter(b => kept.has(b.id) || boardEarned(b, by)).map(b => b.id);
}
export const boardIsEarned = (c: CompanyState, id: BoardId) => earnedBoards(c).includes(id);
/** Record newly earned boards (call after a clear or a shift). Returns the company unchanged when nothing is new. */
export function syncEarned(c: CompanyState): CompanyState {
  const e = c.endless;
  if (!e) return c;
  const now = earnedBoards(c);
  return now.length === e.earned.length ? c : { ...c, endless: { ...e, earned: now } };
}
/** Newly earned boards between two states (the "New board" notice). */
export const boardsGained = (before: CompanyState, after: CompanyState): BoardDef[] => {
  const was = new Set(before.endless?.earned ?? []);
  return (after.endless?.earned ?? []).filter(id => !was.has(id)).map(id => boardDef(id)!);
};

/** Open the Endless Dungeon (the first visit): the original office's ring at the smallest size, no crew. */
export function openEndless(c: CompanyState, now: number): CompanyState {
  if (c.endless) return c;
  if (!endlessOpen(c)) fail(endlessLockLine);
  const t = Number.isFinite(now) ? Math.max(0, now) : 0;
  const e: EndlessState = {
    v: 1, openedAt: t, board: FIRST_BOARD, layout: '24', dungeon: standardBoard(c.seed, FIRST_BOARD, '24', tierOf(c)),
    notice: {}, earned: [],
  };
  return syncEarned({ ...c, endless: e });
}

/**
 * Preview build only (doc 78 §6, the caller checks `VITE_PREVIEW`): open the Endless Dungeon before the Dungeon 3 clear,
 * with a starter Overtime ticket, so Tommy can try it on a fresh company. The slice is marked `early`; the tier stays
 * the real deepest clear (at least 1 for the board), so nothing here outpaces the campaign.
 */
export function openEndlessEarly(c: CompanyState, now: number): CompanyState {
  if (c.endless) return c;
  if (!featureOn('endless') || activeDivision(c) !== 'hq') fail(endlessLockLine);
  const t = Number.isFinite(now) ? Math.max(0, now) : 0;
  const e: EndlessState = {
    v: 1, openedAt: t, board: FIRST_BOARD, layout: '24', dungeon: standardBoard(c.seed, FIRST_BOARD, '24', tierOf(c)),
    notice: {}, earned: [], early: true, farm: newFarm(t),
  };
  return syncEarned({ ...c, endless: e });
}

/** Why the floor plan can't be edited now (null: it can). */
export function buildLocked(c: CompanyState): string | null {
  if (!c.endless) return endlessLockLine;
  if (shiftOn(c)) return SHIFT_LOCK;
  return null;
}
const permitPerks = (best: number): PerkId[] => Array<PerkId>(bonusPermits(best)).fill('permit' as PerkId);
/** The company as the Remodel engine sees the Endless floor plan: the only dungeon, number = tier, no raid. */
function shimOf(c: CompanyState): { shim: CompanyState; n: number } {
  const d = endlessDungeon(c) ?? fail(endlessLockLine);
  const k = d!.n;
  return { shim: { ...c, raid: null, dungeons: [{ ...ensureFranchise(d!), perks: permitPerks(bestFloorOf(c)) }], divisions: undefined }, n: k };
}
/** Put the shim's result back: keep what the edit did to the company, restore the main game, store the floor plan. */
function unshim(c: CompanyState, r: CompanyState): CompanyState {
  const { perks: _p, temps: _t, ...d } = r.dungeons[0]!;
  const e = c.endless!;
  return { ...r, raid: c.raid, dungeons: c.dungeons, divisions: c.divisions, endless: keepHeld(e, { ...e, dungeon: d }) };
}
/**
 * The Remodel editor's view (the UI mounts the unchanged editor on it): the shim company and the dungeon number to
 * edit. Pair it with `endlessUnshim` in the editor's act. Null before the Endless Dungeon opens.
 */
export function endlessShim(c: CompanyState): { company: CompanyState; n: number } | null {
  if (!c.endless) return null;
  const { shim, n } = shimOf(c);
  return { company: shim, n };
}
/**
 * Bring an edit made on the shim back to the live company. Refuses what the Endless Dungeon doesn't allow from the
 * editor: a shape renovation (choose another board instead), any change during a shift.
 */
export function endlessUnshim(c: CompanyState, edited: CompanyState): CompanyState {
  const lock = buildLocked(c); if (lock) fail(lock);
  const d = edited.dungeons[0] ?? fail('That didn’t work. Nothing was changed.');
  const was = c.endless!.dungeon;
  if ((d!.shape ?? 'ring') !== (was.shape ?? 'ring') || d!.tiles.length !== was.tiles.length) fail('Change the shape with another board: open Boards.');
  return unshim(c, edited);
}
/** What confirming a draft would do (the Remodel preview: cost, refunds, synergies, break room, problems). */
export function endlessPreview(c: CompanyState, ops: readonly RemodelOp[]): RemodelPreview {
  const lock = buildLocked(c);
  const { shim, n } = shimOf(c);
  const p = remodelPreview(shim, n, ops);
  return lock && p.ok ? { ...p, ok: false, reason: lock } : p;
}
/** Confirm a draft on the Endless floor plan (throws the readable reason when refused). */
export function endlessRemodel(c: CompanyState, ops: readonly RemodelOp[]): CompanyState {
  const lock = buildLocked(c); if (lock) fail(lock);
  const { shim, n } = shimOf(c);
  return unshim(c, confirmRemodel(shim, n, ops));
}
/** Gold price of raising a room or trap here one level (today's `upgradeCost` at the tier). */
export function endlessUpgradeCost(c: CompanyState, index: number): number {
  const { shim, n } = shimOf(c);
  return tileUpgradeCost(shim, n, index);
}
export function endlessUpgrade(c: CompanyState, index: number): CompanyState {
  const lock = buildLocked(c); if (lock) fail(lock);
  const { shim, n } = shimOf(c);
  return unshim(c, upgradeTile(shim, n, index));
}
/** The floor plan's layout code, with its board and layout (the PvP snapshot's floor plan later: doc 71 §3.3). */
export function endlessCode(c: CompanyState): { board: BoardId; layout: LayoutId; code: string } | null {
  const d = endlessDungeon(c);
  return d ? { board: c.endless!.board, layout: c.endless!.layout, code: exportLayout(d) } : null;
}

/** Why this board and layout can't be chosen now (null: it can). */
export function chooseBlock(c: CompanyState, boardId: BoardId, layoutId: LayoutId): string | null {
  const lock = buildLocked(c); if (lock) return lock;
  const b = boardDef(boardId), l = layoutDef(layoutId);
  if (!b || !l) return 'Unknown board or layout.';
  if (!boardIsEarned(c, boardId)) return 'You haven’t earned that board yet.';
  if (!layoutOpen(l, tierOf(c))) return `${l.size}-tile layouts open with a deeper clear.`;
  if (c.endless!.board === boardId && c.endless!.layout === layoutId) return 'That is the board you have now.';
  return null;
}
export interface ChoosePreview { refundGold: number; stocked: number[]; toBreakRoom: string[]; resets: boolean }
/** What choosing a board would do: the floor plan resets; gold refunds, stocked levels, staff with no desk. */
export function choosePreview(c: CompanyState, boardId: BoardId, layoutId: LayoutId): ChoosePreview {
  const next = chooseResult(c, boardId, layoutId);
  const was = c.endless!.dungeon;
  const stockOf = (d: DungeonState) => [...(d.franchise?.stock?.minion_room ?? []), ...(d.franchise?.stock?.trap ?? [])];
  const left = [...stockOf(was)];
  const stocked = stockOf(next.endless!.dungeon).filter(v => { const k = left.indexOf(v); if (k >= 0) { left.splice(k, 1); return false; } return true; });
  const spareBefore = new Set(c.endless!.spare ?? []);
  return { refundGold: next.gold - c.gold, stocked, toBreakRoom: (next.endless!.spare ?? []).filter(u => !spareBefore.has(u)), resets: true };
}
function chooseResult(c: CompanyState, boardId: BoardId, layoutId: LayoutId): CompanyState {
  const e = c.endless!;
  const was = e.dungeon;
  const fresh = standardBoard(c.seed, boardId, layoutId, tierOf(c));
  // Refunds and the stockroom: today's removal rule for every tile that leaves.
  let rec = { ...fresh.franchise!, ...(was.franchise?.stock ? { stock: was.franchise.stock } : {}) };
  let gold = 0;
  for (const t of was.tiles) { if (t.kind === 'start' || t.kind === 'corridor') continue; gold += refundOf(t).gold; rec = stockIn(rec, t); }
  // Staff: boss rooms keep their crews; room crews take the new rooms in slot order, as desks allow.
  const roomCrew = Object.keys(was.rooms).map(Number).sort((a, b) => a - b).flatMap(k => was.rooms[String(k)] ?? []);
  const rooms: Record<string, string[]> = {};
  const queue = [...roomCrew];
  fresh.tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = []; });
  for (const key of Object.keys(rooms)) rooms[key] = queue.splice(0, roomSlots(fresh.tiles[Number(key)]!.level) + talentBonus(c).roomSlots);
  const dungeon: DungeonState = { ...fresh, franchise: rec, rooms, bosses: { mini: [...was.bosses.mini], mid: [...was.bosses.mid], final: [...was.bosses.final] } };
  const next: EndlessState = keepHeld(e, { ...e, board: boardId, layout: layoutId, dungeon });
  return { ...c, gold: c.gold + gold, endless: next };
}
/** Choose a board and layout: the floor plan resets to its standard kit (see `choosePreview`). */
export function chooseBoard(c: CompanyState, boardId: BoardId, layoutId: LayoutId): CompanyState {
  const block = chooseBlock(c, boardId, layoutId); if (block) fail(block);
  return chooseResult(c, boardId, layoutId);
}
/** Whether the floor plan is still the board's standard kit (the picker's "standard" badge). */
export const endlessIsStandard = (c: CompanyState) => { const d = c.endless?.dungeon; return !!d && layoutString(d.tiles) === d.franchise?.standard && !d.tiles.some(t => t.paid || t.fit); };

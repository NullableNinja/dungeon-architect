import type { CompanyState } from './company';
import { monsterText } from './content';
import { claimIncome, dungeonOf, layoutOf, stationedIn, type BoardTile, type DungeonState } from './dungeon';
import { checkLayout } from './board'; // 20261225-claude-remodel-drag-001: drops re-check the route
import { addXp } from './actions';
import {
  FRANCHISE, applyLayout, buyComponent, componentOf, dungeonPermits, exportLayout, fitOut, importLayout, layoutString, permitAllowance, permitsSpent, removeTile, resetLayout, retrapTile,
  fireCodeGrows, growsPastMaximum, stockOf, swapTiles, synergiesOf, synergyIncomePct, trapBreaksFireCode, trapRows, validateLayout, type Component, type ComponentId, type LayoutProblem, type Synergy, type SynergyId,
} from './franchise';
import { withStaffBanking } from './staffing';
import { dropStaleStances } from './stances'; // soak bot: no stance on a post the remodel took away
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie, startRaid } from './raid'; // v1.0 readiness #10
import { isEarned, opensAtLabel } from './unlocks';
import type { TrapId } from './types'; // v1.0 lead decision 3

/**
 * v0.9 WP-12 Remodel: the player-facing flow over the Franchise Builder engine (franchise.ts).
 *
 * A remodel is a DRAFT: a list of edits (`RemodelOp`) the editor replays on a copy of the company to show the plan.
 * Nothing changes until the player reviews the preview (`remodelPreview`: cost, refunds, synergies gained and lost,
 * staff who go to the break room, levels kept in the stockroom) and confirms (`commitRemodel`). Confirming replays the
 * same edits on the live company, inside `withStaffBanking`, so supervised income is banked at the old staffing first.
 *
 * Rules (docs/38, the WP-12 brief): never during a raid in that dungeon (each edit refuses); staffed monsters keep
 * their posts when their room moves, or go to the break room (posted nowhere) when it is removed, never fired; room
 * and trap levels move with their tile, and a removed tile's levels wait in the stockroom (fit-out levels refund their
 * permits); layout codes copy out and apply in. Every function is pure and deterministic.
 */
export type RemodelOp =
  | { op: 'swap'; a: number; b: number }
  | { op: 'buy'; id: ComponentId; slot: number }
  | { op: 'remove'; slot: number }
  | { op: 'fit'; slot: number }
  /** v1.0 lead decision 3: a trap changes kind in place and keeps its permits, gold paid, fit-out and level. */
  | { op: 'retrap'; slot: number; trap: TrapId }
  | { op: 'reset' }
  | { op: 'apply'; code: string };

const fail = (message: string): never => { throw new Error(message); };
export const REMODEL_LOCK = 'The floor plan is locked during a raid in this dungeon. Finish the raid first.';
/** Whether dungeon n may be remodelled right now (the raid lock). */
export const remodelLocked = (c: CompanyState, n: number) => !!c.raid && c.raid.dungeon === n;

/** One edit on the company (franchise.ts throws a readable Error when it is not allowed). */
export function applyOp(c: CompanyState, n: number, op: RemodelOp): CompanyState {
  switch (op.op) {
    case 'swap': return swapTiles(c, n, op.a, op.b);
    case 'buy': return buyComponent(c, n, op.id, op.slot);
    case 'remove': return removeTile(c, n, op.slot);
    case 'fit': return fitOut(c, n, op.slot);
    case 'retrap': return retrapTile(c, n, op.slot, op.trap);
    case 'reset': return resetLayout(c, n);
    case 'apply': return applyLayout(c, n, op.code);
  }
}
/**
 * v0.9.2 R-051 (VERA-03): Remodel follows the real rollout (the Dungeon 4 clear, or a floor plan already edited), never
 * "Show all features", which only lets the player look at the editor.
 */
export const remodelOpen = (c: CompanyState) => isEarned(c, 'remodel');
/** Why a Remodel edit is refused before the department opens ("Remodel opens after Dungeon 4."). */
export const remodelClosedText = () => `Remodel ${opensAtLabel('remodel').replace(/^O/, 'o')}.`;
/** Replay a draft on the company. Throws on the first edit that is refused. */
export function applyOps(c: CompanyState, n: number, ops: readonly RemodelOp[]): CompanyState {
  if (remodelLocked(c, n)) fail(REMODEL_LOCK);
  if (ops.length && !remodelOpen(c)) fail(remodelClosedText());
  return ops.reduce((x, op) => applyOp(x, n, op), c);
}

// ---------- preview ----------
export interface StaffNotice { uid: string; name: string; from: string }
export interface RemodelPreview {
  /** Edits in the draft and whether the plan differs from the live one at all. */
  edits: number; changed: boolean;
  /** Gold the confirm takes (negative) or gives back (positive): purchases, refunds. */
  gold: number;
  permitsBefore: number; permitsAfter: number; allowance: number;
  /** Slots whose tile changes. */
  slots: number[];
  synergiesBefore: Synergy[]; synergiesAfter: Synergy[];
  gained: SynergyId[]; lost: SynergyId[];
  incomePctBefore: number; incomePctAfter: number;
  /** Staff whose room is removed: they go to the break room (posted nowhere), never fired. */
  toBreakRoom: StaffNotice[];
  /** Staff whose room moved slot: they move with it and keep their post. */
  moved: number;
  /** Levels newly waiting in the stockroom, and levels taken out of it for new tiles. */
  stocked: number[]; restocked: number[];
  problems: LayoutProblem[];
  /** The draft's layout code (copy and share it before confirming). */
  code: string;
  /** Can be confirmed: something changed, no new problems, enough gold, not locked. */
  ok: boolean; reason: string | null;
}
const incomePct = (d: DungeonState) => synergyIncomePct(d); // v0.10 R-025: per distinct synergy
const nameOf = (c: CompanyState, uid: string) => { const m = c.monsters.find(x => x.uid === uid); return m ? m.name ?? monsterText(m.type).name : uid; };
const roomOf = (d: DungeonState, uid: string) => Object.entries(d.rooms).find(([, uids]) => uids.includes(uid))?.[0];
const countIds = (list: Synergy[]) => list.reduce((m, s) => m.set(s.id, (m.get(s.id) ?? 0) + 1), new Map<SynergyId, number>());
const stockedLevels = (d: DungeonState) => { const s = stockOf(d); return [...s.minion_room, ...s.trap]; };
/** Multiset difference a − b (sorted, highest first). */
const minus = (a: number[], b: number[]) => { const left = [...b]; return a.filter(v => { const k = left.indexOf(v); if (k >= 0) { left.splice(k, 1); return false; } return true; }).sort((x, y) => y - x); };

/**
 * v0.10-int: the gold a draft takes or gives back. Past 2^53 the live wallet's difference rounds a small price to 0, so
 * the price is read from the same draft replayed on an exact wallet of 2^52 (prices and refunds below 2^52 stay exact).
 */
function goldDelta(c: CompanyState, n: number, ops: readonly RemodelOp[], next: CompanyState): number {
  if (Math.abs(c.gold) <= Number.MAX_SAFE_INTEGER || next === c) return next.gold - c.gold;
  const EXACT = 2 ** 52;
  try { return applyOps({ ...c, gold: EXACT }, n, ops).gold - EXACT; } catch { return next.gold - c.gold; }
}
/** What confirming `ops` would do to dungeon n, from the live company `c`. Never throws (a refused draft reads as not ok). */
export function remodelPreview(c: CompanyState, n: number, ops: readonly RemodelOp[]): RemodelPreview {
  const before = dungeonOf(c, n);
  let next: CompanyState = c, reason: string | null = null;
  try { next = applyOps(c, n, ops); } catch (e) { reason = (e as Error).message; next = c; }
  const after = dungeonOf(next, n);
  const sb = synergiesOf(before), sa = synergiesOf(after);
  const cb = countIds(sb), ca = countIds(sa);
  const gained = [...ca].filter(([id, k]) => k > (cb.get(id) ?? 0)).map(([id]) => id);
  const lost = [...cb].filter(([id, k]) => k > (ca.get(id) ?? 0)).map(([id]) => id);
  const stillPosted = new Set(stationedIn(after));
  const toBreakRoom = stationedIn(before).filter(uid => !stillPosted.has(uid) && c.monsters.some(m => m.uid === uid))
    .map(uid => ({ uid, name: nameOf(c, uid), from: roomOf(before, uid) ?? '' }));
  const moved = stationedIn(after).filter(uid => { const a = roomOf(before, uid), b = roomOf(after, uid); return a !== undefined && b !== undefined && a !== b; }).length;
  const slots = after.tiles.map((t, i) => (sameTile(t, before.tiles[i]) ? -1 : i)).filter(i => i >= 0);
  const changed = slots.length > 0 || layoutString(after.tiles) !== layoutString(before.tiles);
  const known = new Set(validateLayout(before).map(p => `${p.code}:${p.message}`));
  const grown = growsPastMaximum(before, after) ?? fireCodeGrows(before, after); // v0.9.2 R-024: an older over-cap plan cannot add more; v0.10 R-025 fire code
  const problems = [...validateLayout(after).filter(p => !known.has(`${p.code}:${p.message}`)), ...(grown ? [grown] : [])];
  if (!reason && remodelLocked(c, n)) reason = REMODEL_LOCK;
  if (!reason && !changed) reason = 'No changes yet.';
  if (!reason && problems.length) reason = problems[0]!.message;
  const sBefore = stockedLevels(before), sAfter = stockedLevels(after);
  return {
    edits: ops.length, changed, gold: goldDelta(c, n, ops, next),
    permitsBefore: permitsSpent(before), permitsAfter: permitsSpent(after), allowance: dungeonPermits(before), // Package A 05: review perks
    slots, synergiesBefore: sb, synergiesAfter: sa, gained, lost, incomePctBefore: incomePct(before), incomePctAfter: incomePct(after),
    toBreakRoom, moved, stocked: minus(sAfter, sBefore), restocked: minus(sBefore, sAfter), problems, code: exportLayout(after),
    ok: !reason, reason,
  };
}
const sameTile = (a: BoardTile | undefined, b: BoardTile | undefined) => !!a && !!b && a.kind === b.kind && a.trap === b.trap && a.level === b.level && (a.fit ?? 0) === (b.fit ?? 0);

/**
 * Confirm a remodel: replay the draft on the live company. Anything that moves staff goes through `withStaffBanking`, so
 * a supervised dungeon banks its income at the old staffing first (v0.8 X-04). Throws if the draft is refused.
 */
export function commitRemodel(c: CompanyState, n: number, ops: readonly RemodelOp[], now: number): CompanyState {
  if (!remodelPreview(c, n, ops).ok) return confirmRemodel(c, n, ops); // throws the readable reason, before any banking
  // The board feeds supervisor income (room and trap counts, levels, synergies), so the period so far is paid on the
  // old plan as well as the old staff: bank the remodelled dungeon first, then let withStaffBanking cover the rest.
  const banked = Number.isFinite(now) && dungeonOf(c, n).manager ? claimIncome(c, n, now, addXp) : c;
  return withStaffBanking(banked, x => confirmRemodel(x, n, ops), now);
}
/** The confirm step alone (validation and the edits, no banking): for tests and callers that banked already. */
export function confirmRemodel(c: CompanyState, n: number, ops: readonly RemodelOp[]): CompanyState {
  const preview = remodelPreview(c, n, ops);
  if (!preview.ok) fail(preview.reason ?? 'That remodel cannot be confirmed.');
  const next = applyOps(c, n, ops);
  // 20261225-claude-remodel-drag-001 (soak bot): a removed or moved room's stance goes with the post, never lingers on the slot.
  return { ...next, dungeons: next.dungeons.map(d => (d.n === n ? dropStaleStances(d) : d)) };
}

/** The player-facing line for staff sent to the break room ("Grim and Ash went to the break room..."). */
export function breakRoomNotice(list: readonly StaffNotice[]): string | null {
  if (!list.length) return null;
  const names = list.map(s => s.name);
  const who = names.length === 1 ? names[0]! : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  return `${who} ${list.length === 1 ? 'goes' : 'go'} to the break room: their room is coming out. Nobody is fired; post them again from Staffing.`;
}

// ---------- designed floor plans ----------
export type DesignId = 'standard' | 'gauntlet' | 'suite';
export interface DesignedPlan { id: DesignId; name: string; line: string; ops: RemodelOp[] }
/** Synergy weights for each designed plan (Trap Gauntlet leans on traps; Synergy Suite on everything). */
const WEIGHTS: Record<Exclude<DesignId, 'standard'>, Partial<Record<SynergyId, number>> & { other: number }> = {
  gauntlet: { chain_reaction: 4, rigged_shrine: 3, forge_heated: 3, security_detail: 1, other: 1 },
  suite: { chain_reaction: 2, security_detail: 2, warm_shift: 2, rigged_shrine: 2, forge_heated: 2, rested_staff: 2, research_library: 2, foundry_floor: 2, other: 2 },
};
/** How good a plan is for a design: weighted synergies (Security Detail counts once: theft relief does not stack). */
export function designScore(d: Pick<DungeonState, 'tiles' | 'chords' | 'shape'>, design: Exclude<DesignId, 'standard'>): number {
  const w = WEIGHTS[design];
  let guarded = false;
  return synergiesOf(d).reduce((t, s) => {
    if (s.id === 'security_detail') { if (guarded) return t; guarded = true; }
    return t + (w[s.id] ?? w.other);
  }, 0);
}
const lobbyOk = (tiles: readonly BoardTile[]) => tiles.slice(1, 1 + FRANCHISE.lobbySlots).every(t => t.kind !== 'campfire' && t.kind !== 'shrine');
/**
 * A free rearrangement of dungeon n for a design: only swaps of the tiles it already has (no purchases, no refunds,
 * staff move with their rooms). Greedy and deterministic: repeatedly take the single best-scoring swap (lowest slots
 * on ties) until none helps, at most `rounds` swaps.
 */
export function designSwaps(d: DungeonState, design: Exclude<DesignId, 'standard'>, rounds = 12): RemodelOp[] {
  let tiles = [...d.tiles];
  const ops: RemodelOp[] = [];
  const score = (t: BoardTile[]) => designScore({ tiles: t, chords: d.chords, shape: d.shape }, design);
  for (let round = 0; round < rounds; round++) {
    const base = score(tiles);
    // v0.10 R-025: never more rows than the plan already has. v0.10.3: counted against this round's plan, not the
    // starting one, because the confirm checks every swap on its own (a swap that undid an old row let the next one
    // add a row back, and the whole plan was refused: "Fire code: at most 2 traps in a row").
    const rowsAt = trapRows({ tiles, chords: d.chords, shape: d.shape }).length;
    let best: { a: number; b: number; s: number } | null = null;
    for (let a = 1; a < tiles.length; a++) for (let b = a + 1; b < tiles.length; b++) {
      const x = tiles[a]!, y = tiles[b]!;
      if (x.kind === y.kind && x.trap === y.trap) continue;
      const t = [...tiles]; t[a] = y; t[b] = x;
      if (!lobbyOk(t)) continue;
      if (trapRows({ tiles: t, chords: d.chords, shape: d.shape }).length > rowsAt) continue; // v0.10 R-025 fire code
      const s = score(t);
      if (s > base && (!best || s > best.s)) best = { a, b, s };
    }
    if (!best) break;
    const t = [...tiles]; t[best.a] = tiles[best.b]!; t[best.b] = tiles[best.a]!; tiles = t;
    ops.push({ op: 'swap', a: best.a, b: best.b });
  }
  return ops;
}
/** The designed floor plans the editor offers for dungeon n: the standard plan, Trap Gauntlet and Synergy Suite. */
export function designedPlans(c: CompanyState, n: number): DesignedPlan[] {
  const d = dungeonOf(c, n);
  return [
    { id: 'standard', name: 'Standard floor plan', line: 'The plan this dungeon opened with. Bought components are sold back.', ops: [{ op: 'reset' }] },
    { id: 'gauntlet', name: 'Trap Gauntlet', line: 'Traps side by side so they set each other off, and shrines boxed in by traps.', ops: designSwaps(d, 'gauntlet') },
    { id: 'suite', name: 'Synergy Suite', line: 'As many synergies as your tiles allow: guarded vaults, warm shifts, chain reactions.', ops: designSwaps(d, 'suite') },
  ];
}

/** Read a pasted layout code for a draft op (throws a readable Error on a damaged code). */
export const layoutOp = (code: string): RemodelOp => { importLayout(code); return { op: 'apply', code: code.trim() }; };

/**
 * The simulator's designing player (WP-12 acceptance probe) and a one-tap "Fill my permits" helper: buy traps with the
 * permits left (never gold) on empty corridors, those beside a trap first (Chain Reaction), then rearrange for the
 * Synergy Suite. Deterministic; returns the company unchanged when nothing applies (locked, no permits, no corridors).
 */
export function autoRemodelOps(c: CompanyState, n: number): RemodelOp[] {
  if (remodelLocked(c, n)) return [];
  const ops: RemodelOp[] = [];
  let x = c;
  for (let guard = 0; guard < 8; guard++) {
    const d = dungeonOf(x, n);
    const left = dungeonPermits(d) - permitsSpent(d); // Package A 05: review perks
    if (left < 2) break;
    const corridors = d.tiles.map((t, i) => (i > 0 && t.kind === 'corridor' && !trapBreaksFireCode(d, i) ? i : -1)).filter(i => i >= 0); // v0.10 R-025
    if (!corridors.length) break;
    const nextToTrap = (i: number) => synergiesOf({ tiles: d.tiles.map((t, j) => (j === i ? { kind: 'trap', trap: 'spikes', level: 1 } : t)), chords: d.chords, shape: d.shape }).filter(s => s.id === 'chain_reaction').length;
    const slot = [...corridors].sort((a, b) => nextToTrap(b) - nextToTrap(a) || a - b)[0]!;
    const op: RemodelOp = { op: 'buy', id: 'trap:spikes', slot };
    try { x = applyOp(x, n, op); ops.push(op); } catch { break; }
  }
  const swaps = designSwaps(dungeonOf(x, n), 'suite');
  return [...ops, ...swaps];
}
export function autoRemodel(c: CompanyState, n: number, now = Number.NaN): CompanyState {
  const ops = autoRemodelOps(c, n);
  if (!ops.length) return c;
  // v1.0 readiness #10 (M-10: a free autoRemodel was −8 points at the 20 h company): keep the old board unless the
  // plan scores at least as well on the same scratch raids.
  let draft: CompanyState;
  try { draft = confirmRemodel(c, n, ops); } catch { return c; }
  if (boardScore(draft, n) < boardScore(c, n)) return c;
  try { return commitRemodel(c, n, ops, now); } catch { return c; }
}

/**
 * v1.0 readiness #10: how well dungeon n's board holds, for autoRemodel's regression check. `raids` scratch raids
 * against the dungeon's next party (raid counters far past any real raid, so it never peeks at one), played by the
 * simple policy (first fork option by turn, first card, first build, first memo): 1,000 a raid won plus heroes downed.
 */
export const REMODEL_CHECK = { raids: 16, counterOffset: 1_000_000 };
export function boardScore(c: CompanyState, n: number): number {
  let score = 0;
  for (let k = 0; k < REMODEL_CHECK.raids; k++) {
    let x: CompanyState = { ...c, raid: null, lastOutcome: null, counters: { ...c.counters, raids: REMODEL_CHECK.counterOffset + k } };
    try { x = startRaid(x, n); } catch { return score; }
    for (let guard = 0; guard < 600 && x.raid; guard++) {
      const r = x.raid;
      if (r.stage === 'roll') x = rollDie(x);
      else if (r.stage === 'battle') x = resolveRaidBattle(x);
      else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!);
      else if (r.stage === 'build') x = chooseBuild(x, 0);
      else if (r.stage === 'memo') x = chooseMemo(x, 0);
      else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[r.turn % r.fork!.options.length]!);
    }
    score += (x.lastOutcome?.won ? 1000 : 0) + Math.max(0, (x.stats?.heroesDowned ?? 0) - (c.stats?.heroesDowned ?? 0));
  }
  return score;
}

// ---------- drag and drop (Package A prototype 02, 20261225-claude-remodel-drag-001) ----------
/**
 * What the player holds in the Remodel editor: a tile lifted off the board (its slot) or a component from the tray. The
 * drag layer and the tap-tap fallback ask the same question for every place it could go, so both light the same slots.
 */
export type RemodelCarry = { from: number } | { component: ComponentId };
/** Where a carried thing lands: a slot after START, or the tray (sell a board tile back). */
export type DropAt = number | 'tray';
/** swap: two tiles trade places · move: a tile onto an empty corridor · buy: a component onto a corridor · replace: remove a tile, buy a component there (one undo step) · sell: remove a tile. */
export type DropAction = 'swap' | 'move' | 'buy' | 'replace' | 'sell';
export interface DropVerdict {
  at: DropAt; action: DropAction;
  /** The edits the drop adds to the draft (one undo step). */
  ops: RemodelOp[];
  ok: boolean;
  /** Why it is refused: the engine's own message (fire code, caps, permits, gold, the lobby rule, the route check). */
  reason: string | null;
  /** Permits the drop uses (negative: permits back) and gold it takes (negative: gold back), at the usual Remodel prices. */
  permits: number; gold: number;
  /** True when the drop spends gold because the permits ran out. */
  pastAllowance: boolean;
  gained: SynergyId[]; lost: SynergyId[];
  /** Monsters whose room this drop removes (they go to the break room, never fired). */
  toBreakRoom: number;
}
const sameKind = (t: Pick<BoardTile, 'kind' | 'trap'>, c: Component) => t.kind === c.kind && (c.kind !== 'trap' || (t.trap ?? 'spikes') === c.trap);
/** The draft edits a drop means, or null when it is not a drop at all (onto itself, START, two empty corridors, an empty tile to the tray). */
export function dropOps(d: DungeonState, carry: RemodelCarry, at: DropAt): { action: DropAction; ops: RemodelOp[] } | null {
  const target = at === 'tray' ? null : d.tiles[at];
  if (at !== 'tray' && (at <= 0 || !target)) return null;
  if ('from' in carry) {
    const tile = d.tiles[carry.from];
    if (!tile || carry.from <= 0 || tile.kind === 'corridor') return null;
    if (at === 'tray') return { action: 'sell', ops: [{ op: 'remove', slot: carry.from }] };
    if (at === carry.from) return null;
    return { action: target!.kind === 'corridor' ? 'move' : 'swap', ops: [{ op: 'swap', a: carry.from, b: at }] };
  }
  if (at === 'tray') return null;
  if (target!.kind === 'corridor') return { action: 'buy', ops: [{ op: 'buy', id: carry.component, slot: at }] };
  // v1.0 lead decision 3: a tray trap dropped on a trap of another kind changes its kind and keeps its permit.
  const component = componentOf(carry.component);
  if (target!.kind === 'trap' && component.kind === 'trap' && component.trap && component.trap !== (target!.trap ?? 'spikes')) return { action: 'replace', ops: [{ op: 'retrap', slot: at, trap: component.trap }] };
  return { action: 'replace', ops: [{ op: 'remove', slot: at }, { op: 'buy', id: carry.component, slot: at }] };
}
/**
 * What dropping `carry` at `at` would do to the draft (the company with the draft's edits applied). Pure; never throws.
 * Every drop goes through the same engine edits as the tap editor (`applyOp`: the raid lock, `validateLayout`, the fire
 * code, caps, permits and gold) and the route is re-checked with the board engine's `checkLayout`. No rule or price of
 * its own: a replace is a remove and a buy at their usual prices.
 */
export function dropVerdict(draft: CompanyState, n: number, carry: RemodelCarry, at: DropAt): DropVerdict | null {
  return verdictOn(draft, n, carry, at, beforeOf(draft, n));
}
interface Before { d: DungeonState; synergies: Map<SynergyId, number>; posted: string[]; permits: number }
const beforeOf = (draft: CompanyState, n: number): Before => { const d = dungeonOf(draft, n); return { d, synergies: countIds(synergiesOf(d)), posted: stationedIn(d), permits: permitsSpent(d) }; };
/** checkLayout per route graph: tile edits never change the graph, so one check serves every slot of a pick-up. */
const routeChecks = new WeakMap<object, string[]>();
const routeProblems = (d: DungeonState) => { const l = layoutOf(d); let r = routeChecks.get(l); if (!r) { r = checkLayout(l, d.tiles.length); routeChecks.set(l, r); } return r; };
function verdictOn(draft: CompanyState, n: number, carry: RemodelCarry, at: DropAt, b: Before): DropVerdict | null {
  const plan = dropOps(b.d, carry, at);
  if (!plan) return null;
  const base = { at, action: plan.action, ops: plan.ops, permits: 0, gold: 0, pastAllowance: false, gained: [] as SynergyId[], lost: [] as SynergyId[], toBreakRoom: 0 };
  if (!('from' in carry) && at !== 'tray' && sameKind(b.d.tiles[at]!, componentOf(carry.component))) return { ...base, ok: false, reason: 'Already here.' };
  let next: CompanyState;
  try {
    if (remodelLocked(draft, n)) fail(REMODEL_LOCK);
    if (!remodelOpen(draft)) fail(remodelClosedText());
    next = plan.ops.reduce((x, op) => applyOp(x, n, op), draft);
  } catch (e) { return { ...base, ok: false, reason: (e as Error).message }; }
  const after = dungeonOf(next, n);
  const route = after.tiles.length === b.d.tiles.length && layoutOf(after) === layoutOf(b.d) ? routeProblems(b.d) : checkLayout(layoutOf(after), after.tiles.length);
  if (route.length) return { ...base, ok: false, reason: `The floor plan check fails: ${route[0]}.` };
  const cb = b.synergies, ca = countIds(synergiesOf(after));
  const posted = new Set(stationedIn(after));
  const gold = draft.gold - next.gold;
  return {
    ...base, ok: true, reason: null, permits: permitsSpent(after) - b.permits, gold, pastAllowance: gold > 0,
    gained: [...ca].filter(([id, k]) => k > (cb.get(id) ?? 0)).map(([id]) => id),
    lost: [...cb].filter(([id, k]) => k > (ca.get(id) ?? 0)).map(([id]) => id),
    toBreakRoom: b.posted.filter(uid => !posted.has(uid)).length,
  };
}
/** The places a drop can be judged at: each slot after START, then the tray. */
export const dropPlaces = (d: Pick<DungeonState, 'tiles'>): DropAt[] => [...Array.from({ length: Math.max(0, d.tiles.length - 1) }, (_, i) => i + 1), 'tray'];
/**
 * A pick-up's verdicts, judged a few at a time: `next(budgetMs)` judges places until the budget is spent and returns the
 * new ones (the editor lights the board progressively so a lift on a 40-slot board never blocks a frame); `get(at)`
 * judges one place at once (the slot under the finger). Same verdicts as `dropVerdict`.
 */
export function dropJudge(draft: CompanyState, n: number, carry: RemodelCarry, now: () => number = () => Date.now()) {
  const b = beforeOf(draft, n);
  const done = new Map<DropAt, DropVerdict | null>();
  const queue = dropPlaces(b.d);
  const get = (at: DropAt) => { if (!done.has(at)) done.set(at, verdictOn(draft, n, carry, at, b)); return done.get(at) ?? null; };
  return {
    get,
    next(budgetMs = Infinity): DropVerdict[] {
      const out: DropVerdict[] = []; const t0 = now();
      while (queue.length) { const at = queue.shift()!; const v = get(at); if (v) out.push(v); if (now() - t0 >= budgetMs) break; }
      return out;
    },
    get finished() { return queue.length === 0; },
  };
}
/** Every place `carry` could go on dungeon n (each slot after START, then the tray), with its verdict. */
export function dropVerdicts(draft: CompanyState, n: number, carry: RemodelCarry): DropVerdict[] {
  return dropJudge(draft, n, carry).next();
}

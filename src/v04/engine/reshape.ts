/**
 * v0.12 board redesign (docs/53 §4, Tommy's decisions §7.1, change 20261225-claude-board-build-001).
 *
 * - **Reshape on update (decision 3).** A save from before v0.12 has no `shape` on its dungeons. On load every one takes
 *   its depth shape (`shapeFor`), except Headquarters Dungeon 1, the company's original office, which keeps its ring.
 *   A loop has the ring's own route, so a loop dungeon keeps its tiles, Remodel layout and synergies untouched. Every
 *   other dungeon is laid out afresh on its new shape: its standard floor plan arranged for that shape, its rooms and
 *   traps keeping their levels, its staff following their rooms. A Remodel layout that is replaced has its spend
 *   refunded in full (components' permits and gold, fit-out permits) with an update note; a dungeon being raided right
 *   now is left until the next load.
 * - **Renovate the floor plan (decision 2).** Remodel lets the player pick any shape unlocked so far for a dungeon. The
 *   plan becomes that shape's standard floor plan, exactly as the update does, except that bought components are sold
 *   back at Remodel's usual rate (all permits, half the gold) and fit-outs stay: a renovation never undercuts a removal.
 *
 * Pure functions; every error is a readable Error.
 */
import { createRng } from '../../engine/rng';
import { CHORD_LENGTH, SHAPE_IDS, SHAPE_MIN, SHAPE_TEXT, boardLayout, isShapeId, topologyOf, type ShapeId } from './board';
import type { CompanyState } from './company';
import { benchmarkShapes } from './siteVisitMeta';
import { DIVISION_SHAPES, fitTemps, fitTilesToShape, newDungeon, shapeFor, shapeOf, type BoardTile, type DungeonState } from './dungeon';
import { activeDivision, newDivisionDungeon } from './divisions';
import { FRANCHISE, arrange, codeTile, isStandard, layoutString, permitsSpent, refundOf, relocate, standardOf, stockIn, stockOut, trapRows, type FranchiseRecord } from './franchise';
import type { DivisionId } from './divisions';
import type { TileId, TrapId } from './types';

const fail = (message: string): never => { throw new Error(message); };

/** One dungeon the update (or a renovation) reshaped, and what came back. */
export interface Reshaped { n: number; division: DivisionId; from: ShapeId; to: ShapeId; permits: number; gold: number; benched: number }
/** v0.12: the update note shown once on the Dungeons screen ("Floor plans renovated"). Absent = nothing to say. */
export interface BoardNote { v: 1; dungeons: Reshaped[] }

type Spec = { kind: TileId; trap?: TrapId };
const specOf = (t: Pick<BoardTile, 'kind' | 'trap'>): Spec => (t.kind === 'trap' ? { kind: 'trap', trap: t.trap ?? 'spikes' } : { kind: t.kind });
const bagKey = (specs: readonly Spec[]) => specs.map(s => (s.kind === 'trap' ? `trap:${s.trap}` : s.kind)).sort().join(',');

/**
 * The standard floor plan of dungeon `d` laid out on `shape`: exactly what a new company would get there when the
 * standard tiles match (the seeded generator), otherwise the dungeon's own standard tiles in a seeded shuffle with the
 * lobby rule and the fire code (an older board or a division board). START stays at slot 0.
 */
export function shapeTemplate(seed: string, d: DungeonState, division: DivisionId, shape: ShapeId): Spec[] {
  const standard = [...standardOf(d)].map(ch => codeTile(ch) ?? { kind: 'corridor' as const });
  const fresh = division === 'hq' ? newDungeon(seed, d.n, 0, shape) : newDivisionDungeon(seed, division, d.n, 0);
  if (fresh.tiles.length === standard.length && fresh.shape === shape && bagKey(fresh.tiles.map(specOf)) === bagKey(standard)) return fresh.tiles.map(specOf);
  const rng = createRng(seed, `v12-reshape:${division}:${d.n}:${shape}`);
  const bag = standard.slice(1).map(specOf);
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [bag[i], bag[j]] = [bag[j]!, bag[i]!]; }
  for (let i = 0; i < FRANCHISE.lobbySlots && i < bag.length; i++) if (bag[i]!.kind === 'campfire' || bag[i]!.kind === 'shrine') {
    const k = bag.findIndex((t, idx) => idx > FRANCHISE.lobbySlots + 1 && t.kind !== 'campfire' && t.kind !== 'shrine');
    if (k > 0) [bag[i], bag[k]] = [bag[k]!, bag[i]!];
  }
  const tiles: Spec[] = [{ kind: 'start' }, ...bag];
  return fitTilesToShape(tiles, boardLayout(tiles.length, d.chords ?? CHORD_LENGTH, shape), seed, `${division}:${d.n}`);
}

/** Can dungeon `d` be drawn as `shape` (a board below the shape's smallest size stays a ring)? */
export const shapeFits = (d: Pick<DungeonState, 'tiles'>, shape: ShapeId) => d.tiles.length >= SHAPE_MIN[shape];

/**
 * Dungeon `d` reshaped to `shape`. `mode` 'update' refunds every Remodel spend in full (the update replaced the plan,
 * the player did not); 'renovate' sells bought components back at Remodel's rate and keeps fit-outs. Returns the new
 * dungeon (temps not yet refitted: the caller has the company) and what came back.
 */
export function reshapeDungeon(seed: string, d: DungeonState, division: DivisionId, shape: ShapeId, mode: 'update' | 'renovate'): { d: DungeonState; refund: Reshaped } {
  const from = shapeOf(d);
  const refund: Reshaped = { n: d.n, division, from, to: shape, permits: 0, gold: 0, benched: 0 };
  // Same route (ring ↔ loop): only the drawing changes; tiles, layout record and synergies carry over untouched.
  if (topologyOf(from) === topologyOf(shape) || !shapeFits(d, shape)) return { d: canonical({ ...d, shape: shapeFits(d, shape) ? shape : from }), refund };
  const template = shapeTemplate(seed, d, division, shape);
  const edited = !!d.franchise && !isStandard(d);
  const full = mode === 'update';
  // Bought components go back to the supplier; their levels wait in the stockroom.
  let rec: FranchiseRecord | undefined = d.franchise ? { ...d.franchise } : undefined;
  const paid = d.tiles.filter(t => t.paid);
  if (paid.length) {
    refund.gold = paid.reduce((g, t) => g + (full ? t.paid!.gold : refundOf(t).gold), 0);
    rec = paid.reduce((r, t) => stockIn(r, t), rec ?? { v: 1, standard: layoutString(d.tiles) });
  }
  refund.permits = full ? permitsSpent(d) : paid.reduce((p, t) => p + (t.paid?.permits ?? 0), 0);
  // The update refunds fit-out permits too: those levels come off (the permits are free to fit out again).
  const unfit = (t: BoardTile): BoardTile => { if (!full || !t.fit) return t; const { fit, ...rest } = t; return { ...rest, level: Math.max(1, t.level - fit) }; };
  const pool = d.tiles.map((tile, from) => ({ tile: unfit(tile), from })).filter(p => p.from > 0 && !p.tile.paid && p.tile.kind !== 'corridor');
  const laid = arrange(pool, template);
  for (const j of laid.missing) {
    const want = template[j]!;
    let level = 1;
    if (rec) { const out = stockOut(rec, want.kind); rec = out.rec; level = out.level; }
    laid.tiles[j] = { kind: want.kind, level, ...(want.trap ? { trap: want.trap } : {}) };
  }
  // Tiles beyond the standard plan (traps built at build sites or bought in the Manage drawer) take free corridors,
  // where they keep the fire code if they can.
  const free = template.map((t, j) => (j > 0 && !laid.tiles[j] ? j : -1)).filter(j => j >= 0);
  const draft = (): BoardTile[] => laid.tiles.map((t, j) => (j === 0 ? d.tiles[0]! : t ?? { kind: 'corridor' as const, level: 1 }));
  for (const extra of laid.leftover) {
    const plan = { tiles: draft(), chords: d.chords, shape };
    const rowsNow = trapRows(plan).length;
    // Doc 63 (PR #88): a trap only goes where it keeps the fire code; with no such corridor it goes back to stock,
    // never to the first free slot (that could add an illegal row of traps). Other tiles add no rows, so they always fit.
    const ok = free.find(j => trapRows({ ...plan, tiles: plan.tiles.map((t, k) => (k === j ? extra.tile : t)) }).length <= rowsNow)
      ?? (extra.tile.kind === 'trap' ? undefined : free[0]);
    if (ok === undefined) { rec = stockIn(rec ?? { v: 1, standard: layoutString(d.tiles) }, extra.tile); continue; } // kept in stock, never lost
    free.splice(free.indexOf(ok), 1); laid.tiles[ok] = extra.tile; laid.src[ok] = extra.from;
  }
  laid.src[0] = 0;
  const tiles = draft();
  const staffBefore = Object.values(d.rooms).flat().length;
  const moved = relocate(d, tiles, laid.src);
  refund.benched = Math.max(0, staffBefore - Object.values(moved.rooms).flat().length);
  // Battle stances follow their room too (boss posts never move).
  let stances = d.stances;
  if (stances) {
    const next: Record<string, typeof stances[string]> = {};
    for (const [key, stance] of Object.entries(stances)) {
      if (!key.startsWith('room:')) { next[key] = stance; continue; }
      const j = laid.src.indexOf(Number(key.slice(5)));
      if (j > 0 && tiles[j]!.kind === 'minion_room') next[`room:${j}`] = stance;
    }
    stances = Object.keys(next).length ? next : undefined;
  }
  // The new standard floor plan is the shape's template (Reset to standard restores it). A dungeon never edited keeps no record.
  const record: FranchiseRecord | undefined = rec || edited ? { v: 1, standard: layoutString(template), ...(rec?.stock ? { stock: rec.stock } : {}) } : undefined;
  const { franchise: _f, stances: _s, ...rest } = moved;
  const out = canonical({ ...rest, ...(stances ? { stances } : {}), ...(record ? { franchise: record } : {}), shape } as DungeonState);
  return { d: out, refund };
}
/** Key order as a reload's repair writes it (incomeDust, chords, shape, then the layout record last), so a reshaped save round-trips byte for byte. */
function canonical(d: DungeonState): DungeonState {
  const { incomeDust, chords, shape, franchise, ...rest } = d;
  return { ...rest, ...(incomeDust ? { incomeDust } : {}), ...(chords !== undefined ? { chords } : {}), ...(shape ? { shape } : {}), ...(franchise ? { franchise } : {}) } as DungeonState;
}

/** Shapes the update gives a dungeon: Headquarters Dungeon 1 keeps the ring; every other its depth (or division) shape. */
export const updateShapeFor = (n: number, division: DivisionId): ShapeId => (division === 'hq' && n === 1 ? 'ring' : shapeFor(n, division));

/**
 * v0.12 save migration (on load, from repair): every dungeon without a shape takes its update shape. Idempotent: a
 * dungeon with a shape is never touched again. Refunds are paid into the company's gold and listed in the update note.
 */
export function migrateBoardShapes(c: CompanyState): CompanyState {
  const active = activeDivision(c);
  const done: Reshaped[] = [];
  let gold = 0;
  const fix = (list: readonly DungeonState[] | undefined, division: DivisionId): DungeonState[] | undefined => {
    if (!list || list.every(d => d.shape !== undefined && isShapeId(d.shape))) return list as DungeonState[] | undefined;
    return list.map(d => {
      if (d.shape !== undefined && isShapeId(d.shape)) return d;
      if (division === active && c.raid?.dungeon === d.n) return d; // being raided: reshaped on the next load
      const { d: next, refund } = reshapeDungeon(c.seed, d, division, updateShapeFor(d.n, division), 'update');
      if (topologyOf(refund.from) !== topologyOf(next.shape)) { done.push(refund); gold += refund.gold; }
      return fitTemps(next, { rank: c.rank, talents: c.talents });
    });
  };
  const dungeons = fix(c.dungeons, active)!;
  let divisions = c.divisions;
  if (divisions) {
    const parked: NonNullable<CompanyState['divisions']> = {};
    for (const [id, list] of Object.entries(divisions) as [DivisionId, DungeonState[] | undefined][]) parked[id] = fix(list, id);
    divisions = parked;
  }
  if (dungeons === c.dungeons && divisions === c.divisions) return c;
  const old = repairBoardNote(c.boardNote);
  const note: BoardNote | undefined = done.length || old ? { v: 1, dungeons: [...(old?.dungeons ?? []), ...done] } : undefined;
  return { ...c, gold: c.gold + gold, dungeons, ...(divisions ? { divisions } : {}), ...(note ? { boardNote: note } : {}) };
}
/** A well-formed update note, or undefined. */
export function repairBoardNote(raw: unknown): BoardNote | undefined {
  if (!raw || typeof raw !== 'object' || (raw as BoardNote).v !== 1 || !Array.isArray((raw as BoardNote).dungeons)) return undefined;
  const whole = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0;
  const dungeons = (raw as BoardNote).dungeons.filter(e => e && typeof e === 'object' && whole(e.n) && isShapeId(e.from) && isShapeId(e.to) && whole(e.permits) && whole(e.gold) && whole(e.benched) && typeof e.division === 'string')
    .map(e => ({ n: e.n, division: e.division, from: e.from, to: e.to, permits: e.permits, gold: e.gold, benched: e.benched }));
  return dungeons.length ? { v: 1, dungeons } : undefined;
}
/** The update note, read: the Dungeons screen dismisses it. */
export function dismissBoardNote(c: CompanyState): CompanyState {
  if (c.boardNote === undefined) return c;
  const { boardNote: _n, ...rest } = c;
  return rest as CompanyState;
}
/** One line per reshaped dungeon for the update note. */
export function boardNoteLines(note: BoardNote): string[] {
  return note.dungeons.map(e => {
    const back = [e.gold ? `${e.gold} gold` : '', e.permits ? `${e.permits} permit${e.permits === 1 ? '' : 's'}` : ''].filter(Boolean).join(' and ');
    return `${e.division === 'hq' ? '' : `${e.division === 'postal' ? 'Postal' : 'Kitchen'} `}Dungeon ${e.n} is now ${SHAPE_TEXT[e.to].name.toLowerCase()}.${back ? ` Its Remodel spend came back: ${back}.` : ''}${e.benched ? ` ${e.benched} monster${e.benched === 1 ? '' : 's'} went to the break room.` : ''}`;
  });
}

// ---------- Remodel: Renovate the floor plan ----------
/** Every shape the company has unlocked: the ring and the loop, then each shape of a dungeon depth (or division) opened so far. */
export function unlockedShapes(c: CompanyState): ShapeId[] {
  const active = activeDivision(c);
  const hq = active === 'hq' ? c.dungeons : c.divisions?.hq ?? [];
  const deepest = hq.reduce((m, d) => Math.max(m, d.n), 1);
  const got = new Set<ShapeId>(['ring', 'loop']);
  for (let n = 2; n <= deepest; n++) got.add(shapeFor(n));
  for (const id of Object.keys(DIVISION_SHAPES)) if ((active === id && c.dungeons.length) || c.divisions?.[id as DivisionId]?.length) got.add(DIVISION_SHAPES[id]!);
  for (const s of benchmarkShapes(c)) got.add(s); // docs/58 §9.3: Competitor Analysis's Benchmark Report (a layout choice, never income)
  return SHAPE_IDS.filter(s => got.has(s));
}
/** Why dungeon n can't be renovated to `shape` right now, or null. */
export function renovateBlock(c: CompanyState, n: number, shape: ShapeId): string | null {
  const d = c.dungeons.find(x => x.n === n);
  if (!d) return `Dungeon ${n} is not open yet.`;
  if (c.raid && c.raid.dungeon === n) return 'The floor plan is locked during a raid in this dungeon. Finish the raid first.';
  if (!isShapeId(shape) || !unlockedShapes(c).includes(shape)) return 'That floor plan shape is not unlocked yet. Open deeper dungeons to unlock more shapes.';
  if (shapeOf(d) === shape) return `Dungeon ${n} already has this floor plan.`;
  if (!shapeFits(d, shape)) return 'This dungeon is too small for that shape.';
  return null;
}
/** What renovating dungeon n to `shape` would give back (gold, permits) and send to the break room, without doing it. */
export function renovatePreview(c: CompanyState, n: number, shape: ShapeId): Reshaped {
  const d = c.dungeons.find(x => x.n === n) ?? fail(`Dungeon ${n} is not open yet.`);
  return reshapeDungeon(c.seed, d, activeDivision(c), shape, 'renovate').refund;
}
/**
 * Remodel "Renovate the floor plan": rebuild dungeon n on `shape` (any shape unlocked so far). The plan becomes the
 * shape's standard floor plan; rooms and traps keep their levels, staff follow their rooms, bought components are sold
 * back (all permits, half the gold), fit-outs stay. Free; locked during a raid there.
 */
export function renovateFloorPlan(c: CompanyState, n: number, shape: ShapeId): CompanyState {
  const block = renovateBlock(c, n, shape);
  if (block) fail(block);
  const d = c.dungeons.find(x => x.n === n)!;
  const { d: next, refund } = reshapeDungeon(c.seed, d, activeDivision(c), shape, 'renovate');
  return { ...c, gold: c.gold + refund.gold, dungeons: c.dungeons.map(x => (x.n === n ? fitTemps(next, c) : x)) };
}

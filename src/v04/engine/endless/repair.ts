/**
 * E2 · the `endless` slice's save repair (doc 78 §3.2): a pure function the lead registers in the save guard, after
 * the monsters and main dungeons are repaired. Absent stays absent (golden saves load unchanged). Never throws.
 *
 * - Board and layout must be catalogue ids; otherwise the floor plan resets to the original ring at 24 (crew kept
 *   held in the break room, so nobody skips a notice).
 * - The floor plan gets today's franchise repair and must match its layout's size and shape.
 * - Posts: unknown monsters dropped; a monster posted twice keeps its first desk; a monster also posted in a main
 *   dungeon stays there and leaves here (the main game's progress wins).
 * - Notice only for held monsters, whole times; tickets 0–3; best floor 0–200; a broken run is dropped (its ticket was
 *   spent, nothing else is lost).
 */
import type { CompanyState } from '../company';
import { postOf, withoutMonsters, type DungeonState } from '../dungeon';
import { repairFranchise } from '../franchise';
import { divisionPostOf } from '../divisions';
import { BOSS_GATES } from '../types';
import { FIRST_BOARD, boardDef, catalogueLayout, isBoardId, isLayoutId, layoutDef } from './catalogue';
import { ENDLESS, type EndlessState } from './state';
import { standardBoard } from './build';
import { heldUids } from './hold';
import type { EndlessRun } from './contract';

const MAX_FLOOR = 200;
const whole = (v: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const uidList = (v: unknown): string[] => (Array.isArray(v) ? v.filter((u): u is string => typeof u === 'string' && u.length <= 64) : []);

function sanePlan(raw: unknown, size: number, shape: string): DungeonState | null {
  if (!isObj(raw) || !Array.isArray(raw.tiles) || raw.tiles.length !== size) return null;
  const d = repairFranchise(raw as unknown as DungeonState);
  if (d.tiles[0]?.kind !== 'start' || (d.shape ?? 'ring') !== shape) return null;
  const rooms: Record<string, string[]> = {};
  d.tiles.forEach((t, i) => { if (t.kind === 'minion_room') rooms[String(i)] = uidList(isObj(raw.rooms) ? raw.rooms[String(i)] : []); });
  const b = isObj(raw.bosses) ? raw.bosses : {};
  const { temps: _t, perks: _p, manager: _m, ...rest } = d;
  return { ...rest, rooms, bosses: { mini: uidList(b.mini), mid: uidList(b.mid), final: uidList(b.final) }, manager: null, raidsWon: whole(d.raidsWon), raidsLost: whole(d.raidsLost), cleared: false, lastClaim: 0 };
}
function repairRun(raw: unknown): EndlessRun | undefined {
  if (!isObj(raw) || typeof raw.seed !== 'string' || !isObj(raw.bank) || !Number.isFinite(raw.floor)) return undefined;
  const bank = raw.bank;
  const hp = isObj(raw.crewHp) ? Object.fromEntries(Object.entries(raw.crewHp).filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v >= 0)) as Record<string, number> : {};
  return {
    ...(raw as unknown as EndlessRun), run: Math.max(1, whole(raw.run)), tier: Math.max(1, whole(raw.tier)), floor: Math.max(1, whole(raw.floor, MAX_FLOOR + 1)),
    crew: [...new Set(uidList(raw.crew))].slice(0, 500), crewHp: hp,
    bank: { gold: whole(bank.gold), souls: whole(bank.souls), crates: whole(bank.crates, 100), rareCrates: whole(bank.rareCrates, 100) },
  };
}
/** Repair `company.endless` against the repaired company. */
export function repairEndless(c: CompanyState): CompanyState {
  const raw = (c as { endless?: unknown }).endless;
  if (raw === undefined) return c;
  if (!isObj(raw)) { const { endless: _e, ...rest } = c; return rest as CompanyState; }
  const owned = new Set(c.monsters.map(m => m.uid));
  const mainPosted = (uid: string) => !!postOf(c, uid) || !!divisionPostOf(c, uid);
  const board = isBoardId(raw.board) ? raw.board : FIRST_BOARD;
  const layout = isBoardId(raw.board) && isLayoutId(raw.layout) ? raw.layout : '24';
  const size = layoutDef(layout)!.size, shape = catalogueLayout(board, layout).shape;
  const tier = Math.max(1, whole((raw.dungeon as { n?: unknown } | undefined)?.n) || 1);
  const planned = sanePlan(raw.dungeon, size, shape);
  // Anyone held in a plan that can't be kept goes to the break room of the fresh one.
  const lostPlan = planned ? [] : heldUids({ endless: { dungeon: isObj(raw.dungeon) ? { rooms: isObj(raw.dungeon.rooms) ? raw.dungeon.rooms : {}, bosses: isObj(raw.dungeon.bosses) ? raw.dungeon.bosses : {} } : { rooms: {}, bosses: {} } } as unknown as EndlessState });
  let dungeon = planned ?? standardBoard(c.seed, board, layout, tier);
  // One desk per monster: owned, not posted in a main dungeon, first desk wins.
  const seen = new Set<string>();
  const keep = (uid: string) => { if (!owned.has(uid) || mainPosted(uid) || seen.has(uid)) return false; seen.add(uid); return true; };
  const rooms = Object.fromEntries(Object.keys(dungeon.rooms).map(Number).sort((a, b) => a - b).map(k => [String(k), dungeon.rooms[String(k)]!.filter(keep)]));
  const bosses = Object.fromEntries(BOSS_GATES.map(g => [g, dungeon.bosses[g].filter(keep)])) as DungeonState['bosses'];
  dungeon = { ...dungeon, rooms, bosses };
  const spare = [...uidList(raw.spare), ...lostPlan].filter(keep);
  const held = new Set([...Object.values(rooms).flat(), ...BOSS_GATES.flatMap(g => bosses[g]), ...spare]);
  const notice = isObj(raw.notice) ? Object.fromEntries(Object.entries(raw.notice).filter(([u, t]) => held.has(u) && typeof t === 'number' && Number.isFinite(t) && t >= 0).map(([u, t]) => [u, Math.floor(t as number)])) : {};
  const t = isObj(raw.tickets) ? raw.tickets : {};
  const earned = [...new Set(Array.isArray(raw.earned) ? raw.earned.filter(isBoardId) : [])];
  const p = isObj(raw.paid) ? raw.paid : null;
  const run = repairRun(raw.run);
  const out: EndlessState = {
    v: 1, openedAt: whole(raw.openedAt), board, layout, dungeon: withoutMonsters(dungeon, []), notice,
    tickets: { count: whole(t.count, ENDLESS.tickets.cap), at: whole(t.at) }, best: whole(raw.best, MAX_FLOOR),
    earned: earned.filter(id => !!boardDef(id)),
    ...(spare.length ? { spare } : {}),
    ...(raw.runs !== undefined ? { runs: whole(raw.runs) } : {}),
    ...(p ? { paid: { gold: whole(p.gold), souls: whole(p.souls), crates: whole(p.crates) } } : {}),
    ...(run ? { run } : {}),
  };
  return { ...c, endless: out };
}

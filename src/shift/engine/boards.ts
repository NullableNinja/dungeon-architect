import type { BoardDef, BoardNode, TileType } from './types';

/** Compact board authoring: [id, type, x, y, next...]. */
type Row = [string, TileType, number, number, ...string[]];
const rows = (r: Row[]): BoardNode[] => r.map(([id, type, x, y, ...next]) => ({ id, type, x, y, next }));

/**
 * M1 board "hollows" (working id; display name lives in UI copy). A loop with two forks. The first fork reproduces the
 * handoff acceptance example: from the gate a roll of 5 reaches fork F1 after 2 steps with 3 left; branch A lands on a
 * sanctuary (a3), branch B on a mutation (b3). Forks never chain within 6 steps (validated below).
 */
export const HOLLOWS: BoardDef = {
  id: 'hollows', gate: 'G', laps: 5,
  nodes: rows([
    ['G', 'gate', 0, 8, 'n1'], ['n1', 'treasure', 1, 8, 'F1'], ['F1', 'path', 2, 8, 'a1', 'b1'],
    ['a1', 'path', 3, 7, 'a2'], ['a2', 'camp', 4, 7, 'a3'], ['a3', 'sanctuary', 5, 7, 'a4'], ['a4', 'treasure', 6, 7, 'J1'],
    ['b1', 'trap', 3, 9, 'b2'], ['b2', 'raid', 4, 9, 'b3'], ['b3', 'mutation', 5, 9, 'b4'], ['b4', 'raid', 6, 9, 'J1'],
    ['J1', 'path', 7, 8, 'r1'], ['r1', 'treasure', 7, 7, 'r2'], ['r2', 'raid', 7, 6, 'r3'], ['r3', 'camp', 7, 5, 'F2'],
    ['F2', 'path', 7, 4, 'c1', 'd1'],
    ['c1', 'sanctuary', 6, 3, 'c2'], ['c2', 'treasure', 6, 2, 'c3'], ['c3', 'path', 6, 1, 'J2'],
    ['d1', 'raid', 8, 3, 'd2'], ['d2', 'mutation', 8, 2, 'd3'], ['d3', 'raid', 8, 1, 'J2'],
    ['J2', 'path', 7, 0, 't1'], ['t1', 'treasure', 6, 0, 't2'], ['t2', 'raid', 5, 0, 't3'], ['t3', 'mutation', 4, 0, 't4'],
    ['t4', 'camp', 3, 0, 't5'], ['t5', 'trap', 2, 0, 't6'], ['t6', 'raid', 1, 0, 't7'], ['t7', 'path', 0, 0, 'l1'],
    ['l1', 'treasure', 0, 2, 'l2'], ['l2', 'raid', 0, 4, 'l3'], ['l3', 'sanctuary', 0, 6, 'l4'], ['l4', 'path', 0, 7, 'G'],
  ]),
  lapChanges: [
    [{ id: 'a1', set: 'raid', note: 'Spores spread onto the upper path' }, { id: 'b1', set: 'treasure', note: 'A cache washes up on the lower path' }],
    [{ id: 'c3', set: 'mutation', note: 'Strange growth near the tower stair' }, { id: 'l2', set: 'camp', note: 'Stragglers camp on the west wall' }],
    [{ id: 'r1', set: 'raid', note: 'Scouts hold the east corner' }, { id: 't5', set: 'sanctuary', note: 'A shrine opens in the north hall' }],
    [{ id: 'n1', set: 'raid', note: 'The gate approach is overrun' }, { id: 'd2', set: 'sanctuary', note: 'A healer hides in the east branch' }],
  ],
  invasions: [
    { id: 'novices', enemies: [{ kind: 'rogue', level: 1 }, { kind: 'ranger', level: 1 }] },
    { id: 'organized', enemies: [{ kind: 'knight', level: 2 }, { kind: 'rogue', level: 2 }, { kind: 'cleric', level: 2 }] },
    { id: 'veterans', enemies: [{ kind: 'barbarian', level: 3 }, { kind: 'mage', level: 3 }, { kind: 'cleric', level: 3 }] },
    { id: 'elites', enemies: [{ kind: 'paladin', level: 4 }, { kind: 'mage', level: 4 }, { kind: 'bard', level: 4 }] },
    { id: 'legends', enemies: [{ kind: 'knight', level: 5, boss: true }, { kind: 'mage', level: 5 }, { kind: 'cleric', level: 5 }] },
  ],
};

export const BOARDS: Record<string, BoardDef> = { hollows: HOLLOWS };

export function nodeMap(b: BoardDef): Map<string, BoardNode> { return new Map(b.nodes.map(n => [n.id, n])); }

/** Board invariants: ids unique, every next exists, gate present, no fork reachable within 6 steps of another fork. */
export function validateBoard(b: BoardDef): string[] {
  const errs: string[] = []; const m = nodeMap(b);
  if (m.size !== b.nodes.length) errs.push('duplicate node ids');
  if (!m.has(b.gate)) errs.push('gate missing');
  for (const n of b.nodes) for (const x of n.next) if (!m.has(x)) errs.push(`${n.id} → missing ${x}`);
  for (const n of b.nodes) if (n.next.length > 1) for (const start of n.next) {
    let cur = start;
    for (let i = 1; i < 6; i++) { const c = m.get(cur); if (!c) break; if (c.next.length > 1) { errs.push(`fork ${c.id} within ${i} of ${n.id}`); break; } cur = c.next[0]!; }
  }
  if (b.invasions.length !== b.laps) errs.push('invasions must match laps');
  return errs;
}

import { createRng } from './rng';
import type { Hero, RoomInstance, RunState } from './state';
import { contentFor } from './content';

/** Hero-route floor (DEC-036): heroes roll dice along these squares toward the King. */
export type SquareId = 's1' | 's2' | 's3' | 's4' | 'a1' | 'a2' | 'a3' | 'b1' | 'b2' | 'b3' | 's5' | 's6' | 's7' | 's8';
export type Branch = 'a' | 'b';
export type DieSize = 4 | 6 | 8;

const BEFORE_FORK: readonly SquareId[] = ['s1', 's2', 's3', 's4'];
const BRANCH: Readonly<Record<Branch, readonly SquareId[]>> = { a: ['a1', 'a2', 'a3'], b: ['b1', 'b2', 'b3'] };
const AFTER_FORK: readonly SquareId[] = ['s5', 's6', 's7', 's8'];
/** Every square in auto-placement order. */
export const SQUARES: readonly SquareId[] = [...BEFORE_FORK, ...BRANCH.a, ...BRANCH.b, ...AFTER_FORK];
export const isSquareId = (value: unknown): value is SquareId => SQUARES.includes(value as SquareId);
export const branchOf = (square: SquareId): Branch | null => square[0] === 'a' ? 'a' : square[0] === 'b' ? 'b' : null;
export const branchLabel = (branch: Branch) => branch === 'a' ? 'upper' : 'lower';

/** The squares a hero walks, in order, for one branch. The King follows the last square. */
export function routeSquares(branch: Branch): SquareId[] {
  return [...BEFORE_FORK, ...BRANCH[branch], ...AFTER_FORK];
}

const CLASS_DICE: Readonly<Record<string, DieSize>> = { PALADIN: 4, CLERIC: 4, WARRIOR: 6, MAGE: 6, RANGER: 6, ROGUE: 8 };
export function heroDie(hero: Pick<Hero, 'classId'>, champion: boolean): DieSize {
  return champion ? 4 : CLASS_DICE[hero.classId] ?? 6;
}

const TREASURE_ROOMS = new Set(['VAULT_DESK', 'MIMIC_NEST']);
function branchStats(run: RunState, branch: Branch) {
  const rooms = run.rooms.filter(room => room.square && branchOf(room.square) === branch);
  return {
    rooms: rooms.length,
    guards: rooms.reduce((sum, room) => sum + room.occupantIds.length, 0),
    traps: rooms.filter(room => room.trapId).length,
    treasure: rooms.filter(room => TREASURE_ROOMS.has(room.definitionId) || room.trapId === 'TOLL_GATE').length,
  };
}

const REASONS: Readonly<Record<string, string>> = {
  GREEDY: 'Greedy: follows the glint of treasure.',
  RECKLESS: 'Reckless: charges toward the most guards.',
  ARROGANT: 'Arrogant: wants the toughest welcome.',
  CAUTIOUS: 'Cautious: avoids the busier guard post.',
  FRUGAL: 'Frugal: picks the cheapest-looking way.',
  CURIOUS: 'Curious: wants to see the most rooms.',
  LAZY: 'Lazy: takes the first turning they see.',
  GULLIBLE: 'Gullible: follows whichever sign looks official.',
};

/** Deterministic fork choice from personality and the rooms on each branch. */
export function chooseBranch(run: RunState, hero: Pick<Hero, 'personalityId'>): { branch: Branch; reason: string } {
  const a = branchStats(run, 'a'), b = branchStats(run, 'b');
  const prefer = (score: (s: typeof a) => number): Branch | null => score(a) > score(b) ? 'a' : score(b) > score(a) ? 'b' : null;
  let branch: Branch | null;
  switch (hero.personalityId) {
    case 'GREEDY': branch = prefer(s => s.treasure) ?? prefer(s => s.rooms); break;
    case 'RECKLESS': case 'ARROGANT': branch = prefer(s => s.guards); break;
    case 'CAUTIOUS': branch = prefer(s => -s.guards); break;
    case 'FRUGAL': branch = prefer(s => -s.guards) ?? prefer(s => -s.traps); break;
    case 'CURIOUS': branch = prefer(s => s.rooms); break;
    case 'LAZY': branch = 'a'; break;
    default: branch = null;
  }
  const base = REASONS[hero.personalityId] ?? 'Picks a way at random.';
  if (branch) return { branch, reason: base };
  const coin: Branch = createRng(run.seed, `hero-route:fork:${run.incident}`).nextFloat() < 0.5 ? 'a' : 'b';
  return { branch: coin, reason: hero.personalityId === 'GULLIBLE' ? base : `${base} Both ways look alike, so it's a coin toss.` };
}

/** Probability (0–1) that a hero with this die lands on each square; null branch = unknown, even split. */
export function landingOdds(die: DieSize, branch: Branch | null): Record<SquareId, number> {
  const odds = Object.fromEntries(SQUARES.map(square => [square, 0])) as Record<SquareId, number>;
  const walk = (b: Branch, weight: number) => {
    const route = routeSquares(b);
    const p = [1];
    for (let k = 1; k <= route.length; k++) {
      let sum = 0;
      for (let j = 1; j <= die && k - j >= 0; j++) sum += p[k - j]! / die;
      p[k] = sum;
      odds[route[k - 1]!] += sum * weight;
    }
  };
  if (branch) walk(branch, 1);
  else { walk('a', 0.5); walk('b', 0.5); }
  return odds;
}

function isPathRoom(run: RunState, room: RoomInstance): boolean {
  return contentFor(run).rooms.find(definition => definition.id === room.definitionId)?.kind === 'path';
}

export function firstEmptySquare(rooms: readonly RoomInstance[]): SquareId | null {
  const taken = new Set(rooms.map(room => room.square).filter(Boolean));
  return SQUARES.find(square => !taken.has(square)) ?? null;
}

/** Give every path room without a square the first empty square; supports never sit on squares. */
export function withSquares(run: RunState): RunState {
  if (run.rooms.every(room => room.square || !isPathRoom(run, room))) return run;
  const rooms = run.rooms.map(room => ({ ...room }));
  for (const room of rooms) {
    if (room.square || !isPathRoom(run, room)) continue;
    const square = firstEmptySquare(rooms);
    if (!square) throw new Error('No empty square for this room.');
    room.square = square;
  }
  return { ...run, rooms };
}

/**
 * Route-mode balance (DEC-036). Heroes usually skip some guards, so the King's chamber is a
 * real last line of defense. Values tuned with tests/route-balance.test.ts; see the work log.
 */
export const ROUTE_TUNING = { lordAttack: 4, lordDefense: 1, guardAttack: 1 };

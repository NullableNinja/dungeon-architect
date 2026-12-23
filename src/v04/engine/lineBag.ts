import { createRng } from '../../engine/rng';

/**
 * v1.0 W7 (R-020, DANA-05): the shared no-repeat picker for flavour lines.
 *
 * A pool is read in a fixed shuffled order (a rotation) chosen by a seed. Draw k is `list[order[k mod n]]`, so any n
 * consecutive draws are n different lines, and the pool only starts over after every line has been used once. (A
 * fresh shuffle per pass cannot promise that: the end of one pass and the start of the next could meet on the same
 * line. Keeping one order per seed is the only way any window of n draws is repeat-free.)
 *
 * Two ways to drive it:
 * - **Engine pools** (text the engine stores, such as a party's win quote) pass an index that already counts the
 *   occasions (`counters.raidsWon`, `counters.raidsLost`, `counters.raids`) and a seed from the company. Deterministic,
 *   and it never draws from any engine rng stream: the order comes from its own `createRng(seed, 'v1-line-pool:…')`.
 * - **Presentation pools** (the narration strip, staff cameos) use a `LineBag`: each new occasion key takes the next
 *   draw, and the same key always gets the same line back, so a re-render never changes the words on screen.
 */
export function rotation(n: number, seed: string): number[] {
  const order = Array.from({ length: Math.max(0, n) }, (_, i) => i);
  const rng = createRng(seed, 'v1-line-pool');
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng.nextFloat() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
  return order;
}
const orders = new Map<string, number[]>();
function orderFor(n: number, seed: string): number[] {
  const key = `${n}|${seed}`;
  let order = orders.get(key);
  if (!order) { order = rotation(n, seed); if (orders.size > 256) orders.clear(); orders.set(key, order); }
  return order;
}
/** Draw `index` of the pool `list` read in the rotation for `seed`; undefined for an empty pool. */
export function rotationPick<T>(list: readonly T[], seed: string, index: number): T | undefined {
  if (!list.length) return undefined;
  const i = Number.isFinite(index) ? Math.abs(Math.trunc(index)) : 0;
  return list[orderFor(list.length, seed)[i % list.length]!];
}

/** A random seed for one browser session (presentation pools only; never used by the engine). */
export const sessionSeed = (): string => `session:${Math.random().toString(36).slice(2)}:${Date.now().toString(36)}`;

/**
 * Presentation shuffle bags, one per pool. `pick` gives each new key the pool's next line in rotation; `once` gives a
 * line only to the first event of an occasion (the first trap hit of a type in a raid, say) and nothing to later ones.
 * Memory only: a reload starts a new session with a new seed.
 */
export class LineBag {
  private next = new Map<string, number>();
  private memo = new Map<string, string | undefined>();
  private owner = new Map<string, string>();
  constructor(private seed: string = sessionSeed()) {}
  /** The line for occasion `key` in `pool` (stable for that key). */
  pick(pool: string, list: readonly string[], key: string): string | undefined {
    const id = `${pool}\u0000${key}`;
    if (this.memo.has(id)) return this.memo.get(id);
    const k = this.next.get(pool) ?? 0;
    const line = rotationPick(list, `${this.seed}:${pool}`, k);
    if (line !== undefined) this.next.set(pool, k + 1);
    this.remember(this.memo, id, line);
    return line;
  }
  /** The line for `occasion` if `event` is the first event seen for it (that event keeps it); undefined for later events. */
  once(pool: string, list: readonly string[], occasion: string, event: string): string | undefined {
    const id = `${pool}\u0000${occasion}`;
    const first = this.owner.get(id);
    if (first !== undefined && first !== event) return undefined;
    if (first === undefined) this.remember(this.owner, id, event);
    return this.pick(pool, list, occasion);
  }
  /** How many lines `pool` has handed out this session. */
  drawn(pool: string): number { return this.next.get(pool) ?? 0; }
  private remember<V>(map: Map<string, V>, key: string, value: V) {
    if (map.size > 2000) map.delete(map.keys().next().value as string);
    map.set(key, value);
  }
}
/** The session's presentation bag (the narration strip and staff cameos share it; each pool keeps its own rotation). */
export const SESSION_LINES = new LineBag();

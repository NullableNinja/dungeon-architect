/**
 * Dungeon floor plan (Tommy, 2026-12-22): a top-down room whose route is a graph, not a ring of squares. The outer
 * corridor loops clockwise from START (bottom-left) and two shortcut corridors cut across the room; at a fork the
 * dungeon (the player) chooses which way to herd the party. Positions are in a portrait canvas 1 wide × BOARD_ASPECT
 * tall. Everything is derived from the tile count and `chordLength`, so nothing about layout needs saving.
 */
export const BOARD_ASPECT = 1.7;
export const CHORD_LENGTH = 3;
const PAD = 0.11;

export interface BoardLayout { pos: { x: number; y: number }[]; links: number[][]; ring: number; chords: { fork: number; join: number; nodes: number[]; y: number }[] }

/** Point at distance `t` along the clockwise rectangle perimeter, starting at the bottom-left corner going up. */
function perimeter(t: number): { x: number; y: number } {
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h);
  let d = ((t % total) + total) % total;
  if (d < h) return { x: PAD, y: BOARD_ASPECT - PAD - d };
  d -= h; if (d < w) return { x: PAD + d, y: PAD };
  d -= w; if (d < h) return { x: 1 - PAD, y: PAD + d };
  d -= h; return { x: 1 - PAD - d, y: BOARD_ASPECT - PAD };
}

export function boardLayout(count: number, chordLength = 0): BoardLayout {
  const chordsWanted = chordLength > 0 && count >= 12 + 2 * chordLength ? 2 : 0;
  const ring = count - chordsWanted * chordLength;
  const w = 1 - 2 * PAD, h = BOARD_ASPECT - 2 * PAD, total = 2 * (w + h);
  const pos = Array.from({ length: ring }, (_, i) => perimeter((i / ring) * total));
  const links: number[][] = Array.from({ length: ring }, (_, i) => [(i + 1) % ring]);
  const chords: BoardLayout['chords'] = [];
  // Two shortcut corridors across the room, lower first (the party climbs the left wall and meets it first).
  for (const [c, frac] of [[0, 0.68], [1, 0.34]] as const) {
    if (c >= chordsWanted) break;
    const y = PAD + frac * h;
    const nearest = (side: 'left' | 'right') => pos
      .map((p, i) => ({ i, p }))
      .filter(({ i, p }) => i !== 0 && (side === 'left' ? p.x < PAD + 0.01 : p.x > 1 - PAD - 0.01))
      .sort((a, b) => Math.abs(a.p.y - y) - Math.abs(b.p.y - y))[0]!.i;
    const fork = nearest('left'), join = nearest('right');
    const fy = pos[fork]!.y, jy = pos[join]!.y;
    const nodes: number[] = [];
    for (let k = 0; k < chordLength; k++) {
      const f = (k + 1) / (chordLength + 1);
      nodes.push(pos.length);
      pos.push({ x: PAD + f * w, y: fy + (jy - fy) * f + Math.sin(f * Math.PI) * (c === 0 ? 0.07 : -0.07) });
      links.push([]);
    }
    links[fork] = [...links[fork]!, nodes[0]!];
    nodes.forEach((n, k) => { links[n] = [k + 1 < nodes.length ? nodes[k + 1]! : join]; });
    chords.push({ fork, join, nodes, y: (fy + jy) / 2 });
  }
  return { pos, links, ring, chords };
}

export interface Walk { path: number[]; stop: { at: number; options: number[]; steps: number } | null }
/**
 * Move `steps` tiles from `from`. At a fork the walk stops (returning the options) unless `choice` says which way to go
 * at the first fork it meets; later forks in the same move stop again.
 */
export function walk(layout: BoardLayout, from: number, steps: number, choice?: number): Walk {
  const path: number[] = [];
  let at = from, left = steps, chosen = choice;
  while (left > 0) {
    const next = layout.links[at] ?? [(at + 1) % layout.pos.length];
    let to = next[0]!;
    if (next.length > 1) {
      if (chosen === undefined || !next.includes(chosen)) return { path, stop: { at, options: next, steps: left } };
      to = chosen; chosen = undefined;
    }
    path.push(to); at = to; left -= 1;
  }
  return { path, stop: null };
}
/** Every tile a roll of 1–6 could reach from `from`, exploring both branches of any fork. */
export function reachableTiles(layout: BoardLayout, from: number, max = 6): Map<number, number> {
  const out = new Map<number, number>();
  let frontier = [from];
  for (let step = 1; step <= max; step++) {
    frontier = frontier.flatMap(n => layout.links[n] ?? []);
    for (const n of frontier) if (!out.has(n)) out.set(n, step);
  }
  return out;
}

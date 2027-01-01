/**
 * The walk rule both modes share (DA-067; H1 fh-h1-014, docs/103 M2 §10 "the die means the same thing in both modes"):
 * move `steps` along a graph taking the only next node, stop at a fork with steps left (the player chooses; the caller
 * previews every branch's landing), and stop early on a `stop` node (the Defense gate). Pure; any graph of ids.
 */
export interface WalkGraph { next: (id: string) => readonly string[]; stop?: (id: string) => boolean }
export interface Walk { path: string[]; at: string; left: number; fork: boolean }

/** Walk `steps` from `from`; `firstBranch` is the node to take at the first fork (a choice already made). */
export function walkGraph(g: WalkGraph, from: string, steps: number, firstBranch?: string): Walk {
  const path: string[] = []; let cur = from; let left = steps; let branch = firstBranch;
  while (left > 0) {
    const next = g.next(cur);
    if (next.length === 0) break; // the road's end: unused steps are lost
    let nx: string;
    if (next.length > 1) { if (branch === undefined) return { path, at: cur, left, fork: true }; nx = branch; branch = undefined; }
    else nx = next[0]!;
    cur = nx; path.push(cur); left--;
    if (g.stop?.(cur)) return { path, at: cur, left: 0, fork: false };
  }
  return { path, at: cur, left: 0, fork: false };
}

/** Where each branch of a fork lands with the steps left (the both-landings preview). */
export function forkLandings(g: WalkGraph, at: string, left: number): Walk[] {
  return g.next(at).map(br => walkGraph(g, at, left, br));
}

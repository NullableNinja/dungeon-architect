/**
 * A stand-in road and road movement for the road scene's dev page and tests, until H1's road movement lands in
 * src/expedition (docs/103 §M2 q10). Same rule as the Defense shift (DA-067): the roll is the distance; passing a fork
 * with steps left stops there with both exact landings, tagged A and B. A boss post stops the walk (its guardian blocks
 * the road). Not the engine: no gifts, fights or rewards here, only where the traveler stands.
 */
import type { DayKind } from '../../../expedition/engine/types';
import type { RoadDef, RoadState, RoadStop, StopKind } from './types';

/** The stand-in road: three regions of 13 stops winding up the screen, a fork every region, a boss post at each end. */
export function stubRoad(): RoadDef {
  const stops: RoadStop[] = [];
  const kinds: StopKind[] = ['path', 'fight', 'treasure', 'shrine', 'path', 'camp', 'event', 'fight', 'discovery', 'path', 'treasure', 'fight'];
  let n = 0, y = 0;
  const id = () => `s${n++}`;
  const add = (s: Omit<RoadStop, 'id' | 'next'>) => { const stop: RoadStop = { id: id(), next: [], ...s }; stops.push(stop); return stop; };
  let prev: RoadStop[] = [add({ kind: 'start', region: 0, x: 2, y: 0 })];
  const link = (to: RoadStop) => { for (const p of prev) p.next.push(to.id); prev = [to]; };
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < kinds.length; i++) {
      y -= 1;
      const x = 2.4 + Math.round(Math.sin((y * Math.PI) / 5) * 1.6 * 10) / 10;
      if (i === 4) { // a fork: two lanes of three stops, rejoining
        const lanes = [[-1.4, ['shrine', 'path', 'treasure']], [1.4, ['fight', 'camp', 'event']]] as const;
        const heads: RoadStop[] = [], tails: RoadStop[] = [];
        const from = prev;
        for (const [dx, ks] of lanes) {
          let last: RoadStop | null = null;
          ks.forEach((k, j) => { const s = add({ kind: k, region: r, x: x + dx, y: y - j }); if (last) last.next.push(s.id); else heads.push(s); last = s; });
          tails.push(last!);
        }
        for (const p of from) p.next.push(...heads.map(h => h.id));
        prev = tails; y -= 2; i += 2;
        continue;
      }
      link(add({ kind: kinds[i]!, region: r, x, y }));
    }
    y -= 1.2;
    link(add({ kind: 'boss', region: r, x: 2.4, y, day: (r + 1) * 10 }));
  }
  return { id: 'stub', start: 's0', regions: [{ name: 'The Outskirts', kit: 'sewer' }, { name: 'The Old Works', kit: 'foundry' }, { name: 'The High Tower', kit: 'tower' }], stops };
}

const stopOf = (r: RoadDef, id: string) => r.stops.find(s => s.id === id)!;
/** What a landing is, as the trip's day kind. */
export const dayKindOf = (k: StopKind): DayKind =>
  k === 'shrine' ? 'gift' : k === 'fight' ? 'battle' : k === 'start' || k === 'path' ? 'camp' : (k as DayKind);

/** The stand-in trip on the stand-in road. */
export function stubState(opts: Partial<RoadState> = {}): RoadState {
  const road = opts.road ?? stubRoad();
  return { road, at: road.start, day: 0, days: 30, rolls: 0, seq: 0, phase: { t: 'ready' },
    traveler: { id: 't1', classId: 'knight', job: 'vanguard', level: 3, rank: 1, hp: 80, maxHp: 100, energy: 40 }, ...opts };
}

/** Walk `steps` from `from` along branch choices `picks`; stops at a fork (steps left) or a boss post. */
function walk(r: RoadDef, from: string, steps: number, picks: number[]): { path: string[]; fork?: { at: string; left: number } } {
  const path: string[] = []; let at = from, k = 0;
  for (let i = 0; i < steps; i++) {
    const nx = stopOf(r, at).next;
    if (!nx.length) break;
    if (nx.length > 1 && k >= picks.length) return { path, fork: { at, left: steps - i } };
    at = nx.length > 1 ? nx[picks[k++]!]! : nx[0]!;
    path.push(at);
    if (stopOf(r, at).kind === 'boss') break;
  }
  return { path };
}

/** Roll the day (the stand-in's `roll`). */
export function stubRoll(s: RoadState, die: number): RoadState {
  if (s.phase.t !== 'ready') return s;
  return move({ ...s, day: s.day + 1, rolls: s.rolls + 1 }, s.at, die, die, []);
}
/** Take branch `i` at a fork (the stand-in's `choose`). */
export function stubChoose(s: RoadState, i: number): RoadState {
  if (s.phase.t !== 'fork') return s;
  return move(s, s.phase.at, s.phase.stepsLeft, s.phase.roll, [i]);
}
function move(s: RoadState, from: string, steps: number, die: number, picks: number[]): RoadState {
  const r = s.road, w = walk(r, from, steps, picks);
  if (w.fork) {
    const at = w.path.at(-1) ?? from, left = w.fork.left, nx = stopOf(r, w.fork.at).next as [string, string];
    const previews = nx.map((_, b) => walk(r, at, left, [b]).path);
    const landings = previews.map(p => p.at(-1)!) as [string, string];
    return { ...s, at, seq: s.seq + 1, phase: { t: 'fork', day: s.day, roll: die, at, stepsLeft: left, landings, pathA: [w.path, ...previews] } };
  }
  const at = w.path.at(-1) ?? from;
  return { ...s, at, seq: s.seq + 1, phase: { t: 'travel', day: s.day, roll: die, kind: dayKindOf(stopOf(r, at).kind), path: w.path } };
}
/** The day done (the stand-in's resolve): ready for the next roll. */
export const stubRest = (s: RoadState): RoadState => ({ ...s, seq: s.seq + 1, phase: { t: 'ready' } });

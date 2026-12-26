/**
 * Q2 (docs/78): economy v2 read-outs measured in play. Wraps the realistic driver (tools/sim/marcus.ts `drive`, read-only
 * `onRaid` hook) and, as the simulated player goes, reads E1b's two in-play selectors:
 *
 *   G2 (soft wall on time): for each frontier dungeon, when (active minutes after it became the frontier) its items
 *      first stand at the wall (softWall 'past': the next level costs more than ~1 h of raid income), and whether that
 *      happens before the dungeon is cleared.
 *   G3 (Ready fair): the first time readyForNext says "Ready for Dungeon N", the read it showed, and the result of the
 *      next 10 raids the player plays in N.
 *
 * readyForNext runs 16 scratch raids, so it is read every `readyEvery`th raid at the frontier, not every raid. The
 * switch must be on (the caller sets ECON_V2.enabled). Nothing here writes game state.
 */
import { drive, POLICIES, type DriverOptions } from './marcus';
import { readyForNext, softWall, type Track } from '../../src/v04/engine/progression';
import type { CompanyState } from '../../src/v04/engine/company';
import { CORES } from '../../src/v04/engine/types';

/** wallH: when half its items first stood past the wall; maxShare: the most of its items ever past it while frontier. */
export interface WallRow { n: number; enterH: number; clearH: number | null; wallH: number | null; wallShare: number; maxShare: number }
export interface ReadyRow { n: number; firstH: number; read: number; after: boolean[] }
export interface PlayStudy { seed: string; hours: number; walls: WallRow[]; ready: ReadyRow[]; frontierRaids: number }

const frontierOf = (c: CompanyState) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
/** The frontier's levelled items: training and its rooms and traps (crew and branch levels are not gold-bought here). */
function items(c: CompanyState, n: number): [Track, string][] {
  const d = c.dungeons.find(x => x.n === n);
  const out: [Track, string][] = CORES.map((k): [Track, string] => ['rank', k]);
  d?.tiles.forEach((t, i) => { if (t.kind === 'trap' || t.kind === 'minion_room') out.push(['trap', `${n}:${i}`]); });
  return out;
}

export function playStudy(seed: string, hours: number, player: Omit<DriverOptions, 'activeHours'> = POLICIES.real!.o, readyEvery = 4): PlayStudy {
  const walls = new Map<number, WallRow>(), ready = new Map<number, ReadyRow>();
  let frontierRaids = 0, sinceRead = 0;
  drive(seed, {
    ...player, activeHours: hours,
    onRaid: (c, n, won, h) => {
      player.onRaid?.(c, n, won, h);
      const f = frontierOf(c);
      for (const [k, w] of walls) if (w.clearH === null && c.dungeons.find(d => d.n === k)?.cleared) w.clearH = h;
      let w = walls.get(f);
      if (!w) { w = { n: f, enterH: h, clearH: null, wallH: null, wallShare: 0, maxShare: 0 }; walls.set(f, w); }
      {
        const its = items(c, f), past = its.filter(([t, id]) => softWall(c, t, id).state === 'past').length;
        const share = Math.round((its.length ? past / its.length : 0) * 100) / 100;
        w.maxShare = Math.max(w.maxShare, share);
        if (w.wallH === null && share >= 0.5) { w.wallH = h; w.wallShare = share; }
      }
      // G3: the raids played after the first Ready for that dungeon
      for (const r of ready.values()) if (r.n === n && r.after.length < 10 && h > r.firstH) r.after.push(won);
      if (n === f) {
        frontierRaids += 1;
        if (!ready.has(f) && ++sinceRead >= readyEvery) {
          sinceRead = 0;
          const rd = readyForNext(c);
          if (rd.ready && rd.next !== null && !ready.has(rd.next)) ready.set(rd.next, { n: rd.next, firstH: h, read: rd.read ?? NaN, after: [] });
        }
      }
    },
  });
  return { seed, hours, walls: [...walls.values()].sort((a, b) => a.n - b.n), ready: [...ready.values()].sort((a, b) => a.n - b.n), frontierRaids };
}

/** G3 pooled: the raids after each first Ready, by the read it showed. */
export function readyBuckets(runs: PlayStudy[], edges = [0.6, 0.8, 1.01]): { from: number; to: number; firings: number; raids: number; winPct: number }[] {
  const out = [];
  for (let i = 0; i + 1 < edges.length; i++) {
    const rs = runs.flatMap(r => r.ready).filter(x => x.read >= edges[i]! && x.read < edges[i + 1]!);
    const raids = rs.reduce((a, x) => a + x.after.length, 0), wins = rs.reduce((a, x) => a + x.after.filter(Boolean).length, 0);
    out.push({ from: edges[i]!, to: Math.min(1, edges[i + 1]!), firings: rs.length, raids, winPct: raids ? Math.round((1000 * wins) / raids) / 10 : NaN });
  }
  return out;
}

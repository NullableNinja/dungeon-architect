/**
 * Q2 (docs/78): economy v2 read-outs measured in play. Wraps the realistic driver (tools/sim/marcus.ts `drive`, read-only
 * `onRaid` hook) and, as the simulated player goes, reads E1b's two in-play selectors:
 *
 *   G2 (soft wall on time): for each frontier dungeon, when (active minutes after it became the frontier) its items
 *      first stand at the wall (softWall 'past': the next level costs more than ~1 h of raid income), and whether that
 *      happens before the dungeon is cleared.
 *   G3 (Ready fair): readyForNext shows between a clear and the first raid of the next dungeon (E1b 70b52f1: locked
 *      once that dungeon has a raid; the read crews a copy for it). The first non-null read per dungeon is kept with
 *      whether it said Ready, and the result of the first raid and the first 10 raids the player then plays there.
 *
 * readyForNext's scratch read (16 raids) runs only while it is unlocked, i.e. right after a clear, so reading it after
 * every raid is cheap. The switch must be on (the caller sets ECON_V2.enabled). Nothing here writes game state.
 */
import { drive, POLICIES, type DriverOptions } from './marcus';
import { readyForNext, softWall, type Track } from '../../src/v04/engine/progression';
import type { CompanyState } from '../../src/v04/engine/company';
import { CORES } from '../../src/v04/engine/types';
import { capAudit, capFor, whyCapped } from '../../src/v04/engine/caps';
import { MAX_RANK } from '../../src/v04/engine/data';
import { monsterRarity } from '../../src/v04/engine/recruit';

/**
 * wallH: when half its items first stood past the wall; maxShare: the most of its items ever past it while frontier;
 * lineH: when the soft-wall line ("Each level now takes …") first showed for one of its items (lead's G2, 2026-12-26).
 */
export interface WallRow { n: number; enterH: number; clearH: number | null; wallH: number | null; wallShare: number; maxShare: number; lineH: number | null; lineAtClear: boolean | null; lineAtReady: boolean | null }
export interface ReadyRow { n: number; firstH: number; read: number; ready: boolean; after: boolean[] }
export interface PlayStudy { seed: string; hours: number; walls: WallRow[]; ready: ReadyRow[]; frontierRaids: number }

const frontierOf = (c: CompanyState) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
/** The frontier's levelled items: training and its rooms and traps (crew and branch levels are not gold-bought here). */
function items(c: CompanyState, n: number): [Track, string][] {
  const d = c.dungeons.find(x => x.n === n);
  const out: [Track, string][] = CORES.map((k): [Track, string] => ['rank', k]);
  d?.tiles.forEach((t, i) => { if (t.kind === 'trap' || t.kind === 'minion_room') out.push(['trap', `${n}:${i}`]); });
  return out;
}

export function playStudy(seed: string, hours: number, player: Omit<DriverOptions, 'activeHours'> = POLICIES.real!.o): PlayStudy {
  const walls = new Map<number, WallRow>(), ready = new Map<number, ReadyRow>();
  let frontierRaids = 0;
  drive(seed, {
    ...player, activeHours: hours,
    onRaid: (c, n, won, h) => {
      player.onRaid?.(c, n, won, h);
      const f = frontierOf(c);
      for (const [k, w] of walls) if (w.clearH === null && c.dungeons.find(d => d.n === k)?.cleared) {
        w.clearH = h;
        // the move-on line on the cleared dungeon's own items (its rooms and traps, and training), on the state at the clear
        w.lineAtClear = items(c, k).some(([t, id]) => softWall(c, t, id).line !== '');
      }
      let w = walls.get(f);
      if (!w) { w = { n: f, enterH: h, clearH: null, wallH: null, wallShare: 0, maxShare: 0, lineH: null, lineAtClear: null, lineAtReady: null }; walls.set(f, w); }
      {
        const its = items(c, f), walls = its.map(([t, id]) => softWall(c, t, id)), past = walls.filter(x => x.state === 'past').length;
        if (w.lineH === null && walls.some(x => x.line !== '')) w.lineH = h;
        const share = Math.round((its.length ? past / its.length : 0) * 100) / 100;
        w.maxShare = Math.max(w.maxShare, share);
        if (w.wallH === null && share >= 0.5) { w.wallH = h; w.wallShare = share; }
      }
      // G3: the raids played in a dungeon after its first read, then a fresh read on this state
      const open = ready.get(n);
      if (open && open.after.length < 10 && h > open.firstH) open.after.push(won);
      if (n === f) frontierRaids += 1;
      const rd = readyForNext(c);
      if (rd.next !== null && !ready.has(rd.next)) {
        ready.set(rd.next, { n: rd.next, firstH: h, read: rd.read ?? NaN, ready: rd.ready, after: [] });
        const prev = walls.get(rd.next - 1);
        if (prev && rd.ready) prev.lineAtReady = items(c, rd.next - 1).some(([t, id]) => softWall(c, t, id).line !== '');
      }
    },
  });
  return { seed, hours, walls: [...walls.values()].sort((a, b) => a.n - b.n), ready: [...ready.values()].sort((a, b) => a.n - b.n), frontierRaids };
}

export interface ReadyPool { reads: number; firstWon: number; firstPct: number; raids10: number; pct10: number }
/** G3 pooled: the first raid and the first 10 raids after each dungeon's first read, split by whether it said Ready. */
export function readyPools(runs: PlayStudy[]): { ready: ReadyPool; notReady: ReadyPool } {
  const pool = (want: boolean): ReadyPool => {
    const rs = runs.flatMap(r => r.ready).filter(x => x.ready === want && x.after.length > 0);
    const firstWon = rs.filter(x => x.after[0]).length, raids10 = rs.reduce((a, x) => a + x.after.length, 0), w10 = rs.reduce((a, x) => a + x.after.filter(Boolean).length, 0);
    return { reads: rs.length, firstWon, firstPct: rs.length ? Math.round((1000 * firstWon) / rs.length) / 10 : NaN, raids10, pct10: raids10 ? Math.round((1000 * w10) / raids10) / 10 : NaN };
  };
  return { ready: pool(true), notReady: pool(false) };
}

/** G2 (lead): per seed, the dungeons D2–D13 cleared in the run whose soft-wall line never showed before their clear. */
export function wallMisses(runs: PlayStudy[], from = 2, to = 13): { seed: string; cleared: number; missedBefore: number[]; missedAtClear: number[]; readyWithoutLine: number[] }[] {
  return runs.map(r => {
    const rows = r.walls.filter(w => w.n >= from && w.n <= to && w.clearH !== null);
    return {
      seed: r.seed, cleared: rows.length,
      missedBefore: rows.filter(w => w.lineH === null || w.lineH > w.clearH!).map(w => w.n),
      missedAtClear: rows.filter(w => !w.lineAtClear).map(w => w.n),
      readyWithoutLine: rows.filter(w => w.lineAtReady === false).map(w => w.n),
    };
  });
}

/**
 * G4 (caps and grades, E8's capAudit): drive `player` with the caps on and audit the company after every raid. A company
 * that played from fresh with the caps on must never hold anything over a cap (E8: "must have none").
 */
/**
 * bound: raids after which some monster stood exactly at the level cap, or rank at the rank cap (do the caps bite?).
 * rankBlind: raids where rank sat at its cap (below MAX_RANK) and whyCapped gave no way up (lead: must be 0).
 * rankCatchUp: each time the rank cap rose, the active hours until rank reached the new cap (null: not within the run).
 */
export interface CapStudy { seed: string; player: string; raids: number; bound: { monster: number; rank: number }; rankBlind: number; rankCatchUp: { cap: number; atH: number; hours: number | null }[]; breaches: { h: number; dungeon: number; monsters: string[]; items: string[]; rank: boolean }[]; maxCapDungeon: number }
export function capStudy(seed: string, hours: number, playerName: string, player: Omit<DriverOptions, 'activeHours'>): CapStudy {
  const out: CapStudy = { seed, player: playerName, raids: 0, bound: { monster: 0, rank: 0 }, rankBlind: 0, rankCatchUp: [], breaches: [], maxCapDungeon: 0 };
  let lastCap = 0;
  drive(seed, {
    ...player, activeHours: hours,
    onRaid: (c, n, won, h) => {
      player.onRaid?.(c, n, won, h);
      out.raids += 1;
      const a = capAudit(c, monsterRarity);
      out.maxCapDungeon = Math.max(out.maxCapDungeon, a.dungeon);
      const lv = capFor(c, 'monsterLevel');
      if (c.monsters.some(m => m.level >= lv)) out.bound.monster += 1;
      const rc = capFor(c, 'rank');
      if (c.rank >= rc) out.bound.rank += 1;
      if (c.rank === rc && rc < MAX_RANK && !whyCapped(c, 'rank')) out.rankBlind += 1;
      if (rc > lastCap) { if (lastCap > 0) out.rankCatchUp.push({ cap: rc, atH: Math.round(h * 100) / 100, hours: null }); lastCap = rc; }
      for (const e of out.rankCatchUp) if (e.hours === null && c.rank >= e.cap) e.hours = Math.round((h - e.atH) * 100) / 100;
      if (a.total > 0 && out.breaches.length < 20) out.breaches.push({ h: Math.round(h * 100) / 100, dungeon: a.dungeon, monsters: a.monsters.slice(0, 5), items: a.items.slice(0, 5), rank: a.rank });
    },
  });
  return out;
}

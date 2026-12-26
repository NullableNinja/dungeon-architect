/**
 * Economy v2 proposal (docs/70_ECONOMY_V2.md). A measuring wrapper around the realistic driver (tools/sim/marcus.ts
 * `drive`): per-dungeon income (raids and supervisors / branches), the gold spent while each dungeon is the frontier
 * (the cost to be ready for it), the time there, the frontier win rate by window and when the buyout is first seen and
 * first worth taking.
 *
 * Options are `Variant`s: patches of the exported tuning objects (RAID, SUPERVISOR_INCOME, BUYOUT, TUNING, …) and the
 * Package C switches, applied in this process for one run and restored afterwards. Nothing here changes a shipped
 * value; with the empty variant ("today") every number is today's game.
 */
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { drive, type DriverOptions, type DriverResult } from '../../marcus';
import { REAL_PLAYER } from '../../../../src/v04/engine/simulate';
import { RAID, SUPERVISOR_INCOME, MANAGER_COST, OFFLINE } from '../../../../src/v04/engine/data05';
import { TUNING } from '../../../../src/v04/engine/data';
import { BUYOUT } from '../../../../src/v04/engine/data07';
import { ACTIVE_STREAK } from '../../../../src/v04/engine/activeStreak';
import { BRANCH, EMPIRE_RULES } from '../../../../src/v04/engine/branchRules';
import { ECON_V2 } from '../../../../src/v04/engine/econV2';
import { nextForecast } from '../../../../src/v04/engine/forecast';
import { REMODEL_CHECK, boardScore } from '../../../../src/v04/engine/remodel';
import { partnersView } from '../../../../src/v04/engine/partners';
import { buyoutShares } from '../../../../src/v04/engine/buyout';
import type { CompanyState } from '../../../../src/v04/engine/company';

export const TUNABLE: Record<string, Record<string, unknown>> = {
  RAID, SUPERVISOR_INCOME, MANAGER_COST, OFFLINE, TUNING, BUYOUT: BUYOUT as unknown as Record<string, unknown>,
  ACTIVE_STREAK: ACTIVE_STREAK as unknown as Record<string, unknown>, BRANCH, EMPIRE_RULES, ECON_V2,
};
export interface Variant { note?: string; tune?: Record<string, Record<string, unknown>> }
export function withVariant<T>(v: Variant, f: () => T): T {
  const saved = Object.fromEntries(Object.entries(TUNABLE).map(([k, o]) => [k, { ...o }]));
  try {
    for (const [k, patch] of Object.entries(v.tune ?? {})) Object.assign(TUNABLE[k] ?? (() => { throw new Error(`Unknown tunable ${k}`); })(), patch);
    return f();
  } finally { for (const [k, o] of Object.entries(saved)) { for (const key of Object.keys(TUNABLE[k]!)) delete TUNABLE[k]![key]; Object.assign(TUNABLE[k]!, o); } }
}

const IDLE = { sessionMin: 20, perDay: 3 };
export const PLAYERS: Record<string, Omit<DriverOptions, 'activeHours'>> = {
  roaming: { sim: { ...REAL_PLAYER } },
  dedicated: { sim: { ...REAL_PLAYER, crew: 'dedicated' } },
  'roaming-idle': { sim: { ...REAL_PLAYER }, schedule: IDLE },
  'dedicated-idle': { sim: { ...REAL_PLAYER, crew: 'dedicated' }, schedule: IDLE },
  'roaming-seller': { sim: { ...REAL_PLAYER }, sell: 'doubling' },
  /** Sells whenever the sale at least doubles the partners' bonus (the rule docs/70 proposes the screen teaches). */
  'roaming-seller2x': { sim: { ...REAL_PLAYER }, sell: 'bonus2x' },
  'dedicated-seller2x': { sim: { ...REAL_PLAYER, crew: 'dedicated' }, sell: 'bonus2x' },
  /** Grinders: after each new clear, 10 / 30 more raids on the dungeon just cleared before moving on (docs/70 §3.6). */
  'roaming-grind10': { sim: { ...REAL_PLAYER }, grindRaids: 10 },
  'roaming-grind30': { sim: { ...REAL_PLAYER }, grindRaids: 30 },
};
/** Under branch rules every simulated player uses the branch spender (as tools/sim/ladder.sim.ts does). */
const branchSpender = (o: Omit<DriverOptions, 'activeHours'>) => (EMPIRE_RULES.branches ? { ...o, sim: { ...o.sim, branchSpender: true } } : o);

const RAID_IN = new Set(['pot', 'consolation', 'tickets', 'memos']);
const OUT = new Set(['theft', 'salary', 'hire', 'merge', 'build', 'forge', 'training', 'supervisors']);
export interface DungeonRow {
  n: number;
  /** Active hours when it became the frontier and when it was first cleared (null = not in the run). */
  enter: number; clear: number | null;
  /** Gold earned while it was the frontier: from raids (any dungeon), from supervisors, from the rest. */
  raidIn: number; supIn: number; otherIn: number;
  /** Gold spent while it was the frontier, by kind. */
  spent: Record<string, number>;
  frontierRaids: number; frontierWins: number;
  /** Raids played in this dungeon (any time) and the gold and seconds they took: its own raid earning rate. */
  ownRaids: number; ownRaidGold: number; ownRaidSec: number;
  /** Its supervisor / branch: the gold it paid in total, and the active hour of its first payment. */
  ownSupGold: number; ownSupFirst: number | null;
}
export interface Measure {
  seed: string; player: string; variant: string; hours: number;
  rows: DungeonRow[];
  hourly: { fr: number; fw: number; frontier: number; best: number; shares: number; gold: number; inRaid: number; inSup: number; inOther: number }[];
  buyout: { unlockH: number | null; firstSellAdviceH: number | null; firstSellAdviceAt: number | null; sales: DriverResult['buyouts'] };
  /** The "Ready for Dungeon N" read (docs/70 §3.6): the forecast before every frontier raid, and whether it was won. */
  ready: { n: number; h: number; first: boolean; level: string; won: boolean; scratch?: number }[];
  peakGold: number; peakGoldDay35: number; realDays: number; allFinite: boolean; firstClear: Record<number, number>; bestByHour: number[];
}

export function measure(seed: string, player: string, variantName: string, v: Variant, hours: number): Measure {
  return withVariant(v, () => {
    const rows = new Map<number, DungeonRow>();
    const row = (n: number) => { let r = rows.get(n); if (!r) { r = { n, enter: NaN, clear: null, raidIn: 0, supIn: 0, otherIn: 0, spent: {}, frontierRaids: 0, frontierWins: 0, ownRaids: 0, ownRaidGold: 0, ownRaidSec: 0, ownSupGold: 0, ownSupFirst: null }; rows.set(n, r); } return r; };
    let lastH = 0, lastFrontier = 1, allFinite = true, firstSellH: number | null = null, firstSellAt: number | null = null, raidGoldSince = 0;
    const hourly: Measure['hourly'] = [];
    const ready: Measure['ready'] = []; const seenFrontier = new Set<number>(); let pending: { n: number; h: number; first: boolean; level: string; scratch?: number } | null = null; const readyAt = new Set<number>();
    const hourOf = (h: number) => { const k = Math.floor(h); while (hourly.length <= k) hourly.push({ fr: 0, fw: 0, frontier: 0, best: 0, shares: 0, gold: 0, inRaid: 0, inSup: 0, inOther: 0 }); return hourly[k]!; };
    const r = drive(seed, {
      ...branchSpender(PLAYERS[player]!), activeHours: hours,
      beforeRaid: (c, n, frontier) => {
        pending = null;
        if (env.ECON2_READY && n === frontier && !c.dungeons.find(d => d.n === n)?.cleared) {
          const f = nextForecast(c, n);
          // ECON2_READY=2: the full-raid scratch read (16 scratch raids, remodel's boardScore) until it first reaches 60%.
          const scratch = env.ECON2_READY === '2' && !readyAt.has(n) ? Math.floor(boardScore(c, n) / 1000) / REMODEL_CHECK.raids : undefined;
          if (scratch !== undefined && scratch >= 0.6) readyAt.add(n);
          if (f) { pending = { n, h: lastH, first: !seenFrontier.has(n), level: f.level, ...(scratch !== undefined ? { scratch } : {}) }; seenFrontier.add(n); }
        }
      },
      onBook: (kind, amount, at) => {
        if (!Number.isFinite(amount)) allFinite = false;
        const f = row(at.frontier); if (Number.isNaN(f.enter)) f.enter = at.h;
        const hb = hourOf(at.h);
        if (RAID_IN.has(kind)) { f.raidIn += amount; hb.inRaid += amount; raidGoldSince += amount; }
        else if (kind === 'supervisor') {
          f.supIn += amount; hb.inSup += amount;
          const s = row(at.src); s.ownSupGold += amount; if (s.ownSupFirst === null) s.ownSupFirst = at.h;
        } else if (OUT.has(kind)) f.spent[kind] = (f.spent[kind] ?? 0) + amount;
        else { f.otherIn += amount; hb.inOther += amount; }
      },
      onRaid: (c: CompanyState, n, won, h) => {
        const frontier = c.dungeons.filter(d => !d.cleared).at(-1)?.n ?? c.dungeons.length;
        if (pending && pending.n === n) { ready.push({ ...pending, won }); pending = null; }
        if (n === lastFrontier) { const f = row(n); f.frontierRaids += 1; f.frontierWins += won ? 1 : 0; }
        lastFrontier = frontier;
        const own = row(n); own.ownRaids += 1; own.ownRaidGold += raidGoldSince; own.ownRaidSec += (h - lastH) * 3600; raidGoldSince = 0;
        lastH = h;
        if (!Number.isFinite(c.gold)) allFinite = false;
        const hb = hourOf(h); hb.gold = c.gold; hb.shares = c.shares ?? 0;
        if (firstSellH === null && buyoutShares(c) > 0 && partnersView(c).advice.tone === 'sell') { firstSellH = h; firstSellAt = c.dungeons.filter(d => d.cleared).at(-1)?.n ?? 0; }
      },
    });
    // Frontier windows and clears from the driver's own books.
    r.hours.forEach((hb, k) => { const x = hourOf(k); x.fr = hb.frontierRaids; x.fw = hb.frontierWins; x.frontier = hb.frontier; x.best = r.bestByHour[k] ?? 0; });
    for (const [n, h] of Object.entries(r.firstClear)) row(Number(n)).clear = h;
    return {
      ready, seed, player, variant: variantName, hours, rows: [...rows.values()].sort((a, b) => a.n - b.n), hourly,
      buyout: { unlockH: r.firstClear[BUYOUT.unlockDungeon] ?? null, firstSellAdviceH: firstSellH, firstSellAdviceAt: firstSellAt, sales: r.buyouts },
      peakGold: r.peakGold, peakGoldDay35: r.peakGoldDay35, realDays: r.realDays, allFinite: allFinite && Number.isFinite(r.peakGold), firstClear: r.firstClear, bestByHour: r.bestByHour,
    };
  });
}

/**
 * Hero Expedition sim (M2 groundwork, for tuning): one traveler plays full 30-day trips on Auto through the production
 * combat adapter, over many seeds, by job and mastery rank. Pure and deterministic (seeds `sim-0…`).
 * Runner: src/expedition/sim/report.test.ts (`npm run sim:expedition`).
 * Auto's choices (src/expedition/engine/auto.ts): forks and road events by Auto's rules, gifts by the build-match policy, unless a policy
 * says otherwise (the design's day-12 test forces one gift).
 */
import { JOBS } from '../engine/content';
import { autoStep, bestMatch, forkChoice } from '../engine/auto';
import { giftPool } from '../engine/gifts';
import { EVENTS } from '../engine/content';
import { choose, newTrip, pick } from '../engine/trip';
import type { TripState } from '../engine/types';
import { expeditionCombat, travelerMaxHp } from '../combat';

export const SIM_TRAVELER = { id: 'traveler', classId: 'knight', level: 1 };
/** Which option to take at an offer (index). */
export type Policy = (s: TripState) => number;
export const firstOption: Policy = () => 0;
/** Auto's "take the build match" policy (docs/103 M2 §12), the sim's default player. */
export const buildMatch: Policy = bestMatch;

export interface TripRun { result: 'clear' | 'loss' | 'leave'; day: number; rescueUsed: boolean; gifts: string[]; gold: number }
/** The sim player's answer to a road event (Auto never answers one): the largest heal below 60% HP, else the other option. */
export function eventChoice(s: TripState): number {
  if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'event') return 0;
  const ev = EVENTS[s.phase.offer.id]!.options;
  if (s.traveler.hp < s.traveler.maxHp * 0.6) return ev.reduce((b, x, k) => ((x.heal ?? 0) > (ev[b]!.heal ?? 0) ? k : b), 0);
  return Math.max(0, ev.findIndex(x => !x.heal));
}

/**
 * A full trip on Auto (forks, events and fights by Auto's rules), gifts by `policy`. The gift pool is the one a profile
 * would have at `rank` total mastery ranks (`pool`: 'all' for every gift, as the day-12 test needs).
 */
export function playTrip(seed: string, job: string, rank: number, policy: Policy = buildMatch, classId = SIM_TRAVELER.classId, level = SIM_TRAVELER.level, pool: 'rank' | 'all' = 'rank'): TripRun {
  let s = newTrip({ destination: 'road', traveler: { ...SIM_TRAVELER, classId, level }, job, rank, seed, maxHpOf: travelerMaxHp, ...(pool === 'rank' ? { pool: giftPool(rank) } : {}) });
  for (let i = 0; i < 500 && s.phase.t !== 'report'; i++) {
    // The sim player answers what Auto leaves to the player: gifts (by the policy), road events and forks.
    s = s.phase.t === 'offer' ? pick(s, s.phase.offer.kind === 'gift' ? policy(s) : eventChoice(s), { maxHpOf: travelerMaxHp })
      : s.phase.t === 'fork' ? choose(s, forkChoice(s))
      : autoStep(s, { combat: expeditionCombat, maxHpOf: travelerMaxHp });
  }
  const result = s.phase.t === 'report' ? s.phase.result : 'loss';
  return { result, day: s.day, rescueUsed: s.rescues === 0, gifts: s.gifts, gold: s.earned.gold };
}

export interface SimRow { job: string; rank: number; trips: number; clears: number; avgDay: number; rescues: number; lostBy: [number, number, number]; lostBefore30: number; losses: number }
export function expeditionSim(opts: { seeds?: number; jobs?: readonly string[]; ranks?: readonly number[] } = {}): SimRow[] {
  const seeds = opts.seeds ?? 100, jobs = opts.jobs ?? Object.keys(JOBS), ranks = opts.ranks ?? [0, 3, 5];
  return jobs.flatMap(job => ranks.map(rank => {
    const runs = Array.from({ length: seeds }, (_, k) => playTrip(`sim-${k}`, job, rank));
    const lost = runs.filter(r => r.result === 'loss');
    return { job, rank, trips: seeds, clears: runs.filter(r => r.result === 'clear').length, avgDay: runs.reduce((t, r) => t + r.day, 0) / seeds,
      rescues: runs.filter(r => r.rescueUsed).length, losses: lost.length, lostBefore30: lost.filter(r => r.day < 30).length, lostBy: [lost.filter(r => r.day <= 10).length, lost.filter(r => r.day > 10 && r.day <= 20).length, lost.filter(r => r.day > 20).length] as [number, number, number] };
  }));
}

const pct = (a: number, b: number) => (b ? `${Math.round((100 * a) / b)}%` : '–');
export function simTable(rows: readonly SimRow[]): string {
  return ['| job | mastery rank | cleared | avg day reached | rescue used | lost on days 1–10 / 11–20 / 21–30 | losses before day 30 |', '|---|---|---|---|---|---|---|',
    ...rows.map(r => `| ${r.job} | ${r.rank} | ${pct(r.clears, r.trips)} | ${r.avgDay.toFixed(1)} | ${pct(r.rescues, r.trips)} | ${r.lostBy.join(' / ')} | ${pct(r.lostBefore30, r.losses)} |`)].join('\n');
}

/**
 * The design's example (GAMEPLAY_AND_ECONOMY, Hero Expeditions): a traveler who opens with lightning chooses, on day 12,
 * between a bounce to every foe (Arc Jump) and healing on hits (Vampiric Grip). Both are forced at day 12 when offered
 * (else the first option), over the same seeds, so the rest of the trip is the same draw.
 */
export function day12Test(seeds = 100): { choice: string; trips: number; offered: number; clears: number; avgDay: number }[] {
  return ['arc_jump', 'vampiric_grip'].map(choice => {
    let offered = 0;
    const policy: Policy = s => {
      if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift') return 0;
      const i = s.phase.offer.options.indexOf(choice);
      if (s.day === 12 && i >= 0) { offered++; return i; }
      // Before day 12 take neither test gift (so day 12's scripted offer stands); after it, never the other one.
      const avoid = s.day < 12 ? ['arc_jump', 'vampiric_grip'] : [choice === 'arc_jump' ? 'vampiric_grip' : 'arc_jump'];
      return Math.max(0, s.phase.offer.options.findIndex(o => !avoid.includes(o)));
    };
    const runs = Array.from({ length: seeds }, (_, k) => playTrip(`sim-${k}`, 'stormcaller', 0, policy, undefined, undefined, 'all'));
    return { choice, trips: seeds, offered, clears: runs.filter(r => r.result === 'clear').length, avgDay: runs.reduce((t, r) => t + r.day, 0) / seeds };
  });
}
